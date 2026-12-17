import { describe, it } from 'node:test';
import assert from 'node:assert';
import { GForceProcessor } from '../utils/gForce.ts';
import { computeTripMetrics, type GpsSample } from '../utils/telemetry.ts';
import { serializeTraceToCsv } from '../utils/traceLogger.ts';

describe('G-Force Processor & Trip Averages', () => {
  it('never labels BRAKE while cruising, paused, or below 10 km/h', () => {
    const gf = new GForceProcessor();

    // Paused
    const paused = gf.process({
      acceleration: { x: 0, y: -4.0, z: 0 },
      timestampMs: 1000,
      speedKmh: 60,
      isRecording: true,
      isPaused: true,
      gpsHeadingDeg: 0,
    });
    assert.strictEqual(paused.longitudinalG, 0);
    assert.strictEqual(paused.isBraking, false);

    // Below 10 km/h
    const slow = gf.process({
      acceleration: { x: 0, y: -4.0, z: 0 },
      timestampMs: 2000,
      speedKmh: 8,
      isRecording: true,
      isPaused: false,
      gpsHeadingDeg: 0,
    });
    assert.strictEqual(slow.longitudinalG, 0);
    assert.strictEqual(slow.isBraking, false);
  });

  it('ignores spikes above ±1.2 G and requires >= 300ms below -0.15 G for BRAKE', () => {
    const gf = new GForceProcessor();

    // Spike > 1.2 G (e.g. 20 m/s^2 ~ 2.04 G) -> ignored
    const spike = gf.process({
      acceleration: { x: 0, y: -20, z: 0 },
      timestampMs: 1000,
      speedKmh: 70,
      isRecording: true,
      isPaused: false,
      gpsHeadingDeg: 0,
    });
    assert.strictEqual(spike.longitudinalG, 0);
    assert.strictEqual(spike.isBraking, false);

    // Sustained -0.35 G braking over 400ms
    let out = spike;
    for (let t = 1100; t <= 1600; t += 100) {
      out = gf.process({
        acceleration: { x: 0, y: -5.0, z: 0 },
        timestampMs: t,
        speedKmh: 65,
        isRecording: true,
        isPaused: false,
        gpsHeadingDeg: 0,
      });
    }
    assert.strictEqual(out.isBraking, true);
    assert.ok(out.longitudinalG < -0.15 && out.longitudinalG >= -1.2);
    assert.ok(out.peakBrakeG < -0.15);
  });

  it('enforces movingTimeSeconds <= durationSeconds and computes moving vs overall averages', () => {
    const start = 1_000_000;
    const samples: GpsSample[] = [];
    let lat = -1.292;
    // 10s moving at 20 m/s, then 20s stopped at 0 m/s
    for (let i = 0; i < 30; i++) {
      const speed = i < 10 ? 20 : 0;
      if (i < 10) lat -= 20 / 111_139;
      samples.push({
        latitude: lat,
        longitude: 36.8219,
        speed,
        timestamp: start + i * 1000,
        accuracy: 8,
      });
    }

    const metrics = computeTripMetrics(samples, start, start + 30_000, []);
    assert.strictEqual(metrics.durationSeconds, 30);
    assert.ok(metrics.movingTimeSeconds <= metrics.durationSeconds, 'movingTime must be <= wall time');
    assert.ok(metrics.movingTimeSeconds >= 8 && metrics.movingTimeSeconds <= 11);
    assert.ok(metrics.avgSpeedKmh > metrics.overallAvgSpeedKmh, 'Moving avg must exceed wall-time overall avg when stopped');
  });

  it('serializes trace entries to valid CSV', () => {
    const csv = serializeTraceToCsv([
      {
        timestamp: 1700000000000,
        lat: -1.2921,
        lng: 36.8219,
        speed: 22.22,
        accuracy: 7.5,
        bearing: 180.0,
        filteredSpeed: 22.1,
        state: 'recording',
      },
    ]);
    const lines = csv.split('\n');
    assert.strictEqual(lines.length, 2);
    assert.strictEqual(lines[0], 'timestamp,lat,lng,speed,accuracy,bearing,filtered_speed,state');
    assert.ok(lines[1].endsWith(',recording'));
  });
});
