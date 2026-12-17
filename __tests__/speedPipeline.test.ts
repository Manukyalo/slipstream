import { describe, it } from 'node:test';
import assert from 'node:assert';
import { SpeedPipeline, type RawGpsFix } from '../utils/speedPipeline.ts';

describe('Speed & Distance Pipeline + Trace Replays', () => {
  it('shows speed immediately on the first good fix (no 3-fix gate)', () => {
    const pipeline = new SpeedPipeline();

    const fix1: RawGpsFix = {
      latitude: -1.2921,
      longitude: 36.8219,
      speed: 10, // 36 km/h
      accuracy: 8,
      timestamp: 1000,
    };
    const out1 = pipeline.processFix(fix1);
    assert.strictEqual(out1.displaySpeedKmh, 36);
    assert.strictEqual(out1.quality, 'good');
    assert.strictEqual(out1.consecutiveGoodFixes, 1);
  });

  it('falls back to distance/dt when coords.speed is null or negative on good fixes', () => {
    const pipeline = new SpeedPipeline();

    pipeline.processFix({
      latitude: -1.2920,
      longitude: 36.8219,
      speed: null,
      accuracy: 8,
      timestamp: 1000,
    });

    // ~22.2 m south in 1 second -> ~22.2 m/s (~80 km/h)
    const out2 = pipeline.processFix({
      latitude: -1.2922,
      longitude: 36.8219,
      speed: -1,
      accuracy: 8,
      timestamp: 2000,
    });

    assert.ok(out2.displaySpeedKmh !== null && out2.displaySpeedKmh >= 40, 'Should compute fallback speed from displacement');
    assert.ok(out2.totalDistanceMeters > 15);
  });

  it('trace replay: steady cruising at 80 km/h never triggers auto-pause', () => {
    const pipeline = new SpeedPipeline();
    let lat = -1.2920;
    const stepLat = 22.22 / 111_139; // ~22.22 m/s = 80 km/h

    for (let i = 0; i < 60; i++) {
      lat -= stepLat;
      const out = pipeline.processFix({
        latitude: lat,
        longitude: 36.8219,
        speed: 22.22,
        accuracy: 7,
        timestamp: 1000 + i * 1000,
      });
      assert.strictEqual(out.isAutoPaused, false, `Cruising fix ${i} must never auto-pause`);
      assert.ok(out.displaySpeedKmh !== null && out.displaySpeedKmh >= 78 && out.displaySpeedKmh <= 82);
    }
    assert.ok(pipeline.getStatus().movingTimeSeconds >= 58);
  });

  it('trace replay: stop and go enters auto-pause after 15s and resumes immediately > 3 m/s', () => {
    const pipeline = new SpeedPipeline();
    let lat = -1.2920;

    // 5s moving at 10 m/s
    for (let i = 0; i < 5; i++) {
      lat -= 10 / 111_139;
      const out = pipeline.processFix({
        latitude: lat,
        longitude: 36.8219,
        speed: 10,
        accuracy: 8,
        timestamp: 1000 + i * 1000,
      });
      assert.strictEqual(out.isAutoPaused, false);
    }

    // 22s stopped at 0.2 m/s with < 3m jitter (allows EMA decay + 15s window)
    for (let i = 5; i < 27; i++) {
      const out = pipeline.processFix({
        latitude: lat + Math.sin(i) * 0.00001,
        longitude: 36.8219,
        speed: 0.2,
        accuracy: 8,
        timestamp: 1000 + i * 1000,
      });
      if (i < 20) {
        assert.strictEqual(out.isAutoPaused, false, `Must not auto-pause before 15s (t=${i})`);
      }
      if (i === 26) {
        assert.strictEqual(out.isAutoPaused, true, 'Must enter auto-pause after 15s continuous stop');
      }
    }

    // Accelerate immediately > 3 m/s (e.g. 5 m/s)
    lat -= 5 / 111_139;
    const resumeOut = pipeline.processFix({
      latitude: lat,
      longitude: 36.8219,
      speed: 5.0,
      accuracy: 8,
      timestamp: 23_000,
    });
    assert.strictEqual(resumeOut.isAutoPaused, false, 'Must exit auto-pause immediately when speed > 3 m/s');
  });

  it('trace replay: red light (< 15s stop) never triggers auto-pause', () => {
    const pipeline = new SpeedPipeline();
    let lat = -1.2920;

    for (let i = 0; i < 5; i++) {
      lat -= 12 / 111_139;
      pipeline.processFix({
        latitude: lat,
        longitude: 36.8219,
        speed: 12,
        accuracy: 8,
        timestamp: 1000 + i * 1000,
      });
    }

    // 10s red light (< 15s threshold)
    for (let i = 5; i < 15; i++) {
      const out = pipeline.processFix({
        latitude: lat,
        longitude: 36.8219,
        speed: 0,
        accuracy: 8,
        timestamp: 1000 + i * 1000,
      });
      assert.strictEqual(out.isAutoPaused, false);
    }
  });

  it('trace replay: tunnel dropout holds last speed for <= 2s, then shows dash, without jump', () => {
    const pipeline = new SpeedPipeline();
    let lat = -1.2920;

    for (let i = 0; i < 3; i++) {
      lat -= 20 / 111_139;
      pipeline.processFix({
        latitude: lat,
        longitude: 36.8219,
        speed: 20, // 72 km/h
        accuracy: 8,
        timestamp: 1000 + i * 1000,
      });
    }

    const distBeforeTunnel = pipeline.getStatus().totalDistanceMeters;

    // 1.5s into tunnel: weak fix -> should still hold ~72 km/h
    const holdOut = pipeline.processFix({
      latitude: -1.3500,
      longitude: 36.9000,
      speed: 35,
      accuracy: 65,
      timestamp: 4500,
    });
    assert.strictEqual(holdOut.quality, 'weak');
    assert.ok(holdOut.displaySpeedKmh !== null && holdOut.displaySpeedKmh >= 65, 'Must hold last good speed up to 2s');
    assert.strictEqual(holdOut.totalDistanceMeters, distBeforeTunnel);

    // 3.5s into tunnel (> 2s): weak fix -> must show dash (null)
    const dashOut = pipeline.processFix({
      latitude: -1.3500,
      longitude: 36.9000,
      speed: 35,
      accuracy: 65,
      timestamp: 6500,
    });
    assert.strictEqual(dashOut.displaySpeedKmh, null, 'Must show dash after > 2s of weak fixes');
    assert.strictEqual(dashOut.totalDistanceMeters, distBeforeTunnel);
  });

  it('trace replay: weak first fix shows dash and 0 distance', () => {
    const pipeline = new SpeedPipeline();

    const out = pipeline.processFix({
      latitude: -1.2921,
      longitude: 36.8219,
      speed: 15,
      accuracy: 42,
      timestamp: 1000,
    });

    assert.strictEqual(out.displaySpeedKmh, null);
    assert.strictEqual(out.quality, 'weak');
    assert.strictEqual(out.consecutiveGoodFixes, 0);
    assert.strictEqual(out.totalDistanceMeters, 0);
  });

  it('trace replay: parked jitter keeps speed 0 and distance 0', () => {
    const pipeline = new SpeedPipeline();
    const baseLat = -1.2921;
    const baseLng = 36.8219;

    for (let i = 0; i < 20; i++) {
      const out = pipeline.processFix({
        latitude: baseLat + Math.sin(i) * 0.00002, // ~2m jitter
        longitude: baseLng + Math.cos(i) * 0.00002,
        speed: 0,
        accuracy: 10,
        timestamp: 1000 + i * 1000,
      });
      assert.strictEqual(out.displaySpeedKmh, 0, `Parked fix ${i} must show 0 km/h`);
      assert.strictEqual(out.totalDistanceMeters, 0, 'Parked jitter must accumulate 0m distance');
    }
    assert.strictEqual(pipeline.getStatus().isAutoPaused, true);
  });

  it('resets all metrics back to idle when reset() is called', () => {
    const pipeline = new SpeedPipeline();
    for (let i = 0; i < 5; i++) {
      pipeline.processFix({
        latitude: -1.2920 - i * 0.0002,
        longitude: 36.8219,
        speed: 20,
        accuracy: 8,
        timestamp: 1000 + i * 1000,
      });
    }
    assert.ok(pipeline.getStatus().totalDistanceMeters > 0);
    pipeline.reset();
    const status = pipeline.getStatus();
    assert.strictEqual(status.consecutiveGoodFixes, 0);
    assert.strictEqual(status.totalDistanceMeters, 0);
    assert.strictEqual(status.topSpeedKmh, 0);
    assert.strictEqual(status.movingTimeSeconds, 0);
    assert.strictEqual(status.isAutoPaused, false);
  });
});
