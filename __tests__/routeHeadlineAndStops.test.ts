import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  buildRouteHeadline,
  buildUniqueConsecutiveChain,
  formatHeadlineDuration,
  formatRouteChainArrows,
  formatRunDate,
  formatViaTowns,
} from '../utils/routeHeadline.ts';
import { computeTripMetrics, detectStationaryStops, type GpsSample } from '../utils/telemetry.ts';

describe('Route Headline, Date, Chain & Stop Detection', () => {
  it('formats run startedAt as "5 Oct 2026" and never falls back to Date.now()', () => {
    assert.strictEqual(formatRunDate('2026-10-05T10:30:00Z'), '5 Oct 2026');
    assert.strictEqual(formatRunDate(null), '');
    assert.strictEqual(formatRunDate(undefined), '');
    assert.strictEqual(formatRunDate('invalid-date'), '');
  });

  it('formats headline duration dropping zero parts and using "1hr" for 1 hour', () => {
    assert.strictEqual(formatHeadlineDuration(8 * 3600 + 45 * 60), '8hrs 45min');
    assert.strictEqual(formatHeadlineDuration(3 * 3600), '3hrs');
    assert.strictEqual(formatHeadlineDuration(3600 + 30 * 60), '1hr 30min');
    assert.strictEqual(formatHeadlineDuration(3600), '1hr');
    assert.strictEqual(formatHeadlineDuration(45 * 60), '45min');
  });

  it('builds route headlines for point-to-point, same-town loop, and offline fallback', () => {
    assert.strictEqual(
      buildRouteHeadline({
        startPlace: 'Mombasa',
        endPlace: 'Nairobi',
        durationSeconds: 8 * 3600 + 45 * 60,
        distanceMeters: 480_000,
      }),
      'Mombasa – Nairobi  8hrs 45min',
    );

    assert.strictEqual(
      buildRouteHeadline({
        startPlace: 'Nairobi',
        endPlace: 'Nairobi',
        durationSeconds: 3600 + 30 * 60,
        distanceMeters: 18_000,
      }),
      'Nairobi loop  1hr 30min',
    );

    const offline = buildRouteHeadline({
      startPlace: null,
      endPlace: null,
      durationSeconds: 45 * 60,
    });
    assert.strictEqual(offline, 'Drive  45min');
    assert.ok(!offline.toLowerCase().includes('unknown'));
  });

  it('deduplicates consecutive towns and formats via / arrow chains', () => {
    const chain = buildUniqueConsecutiveChain([
      'Mombasa',
      'Mombasa',
      'Voi',
      'Mtito Andei',
      'Kibwezi',
      'Machakos',
      'Nairobi',
    ]);
    assert.deepStrictEqual(chain, ['Mombasa', 'Voi', 'Mtito Andei', 'Kibwezi', 'Machakos', 'Nairobi']);

    // >5 towns => first + 3 middle + last
    const arrows = formatRouteChainArrows(chain);
    assert.ok(arrows !== null);
    assert.strictEqual(arrows!.split(' → ').length, 5);
    assert.ok(arrows!.startsWith('Mombasa → '));
    assert.ok(arrows!.endsWith(' → Nairobi'));

    // via line only for >50 km
    assert.strictEqual(formatViaTowns(chain, 20_000), null);
    const via = formatViaTowns(chain, 480_000);
    assert.ok(via !== null && via.startsWith('via ') && via.split(' • ').length === 3);
  });

  it('detects >60s stops (<3 km/h), keeps them as waypoints, and excludes stop time from moving time', () => {
    const start = 1_000_000;
    const samples: GpsSample[] = [];
    let lat = -1.292;

    // 30s driving at 20 m/s
    for (let i = 0; i < 30; i++) {
      lat -= 20 / 111_139;
      samples.push({ latitude: lat, longitude: 36.8219, speed: 20, timestamp: start + i * 1000, accuracy: 8 });
    }
    // 90s fuel stop at 0.3 m/s (< 3 km/h)
    for (let i = 30; i < 120; i++) {
      samples.push({ latitude: lat, longitude: 36.8219, speed: 0.3, timestamp: start + i * 1000, accuracy: 8 });
    }
    // 30s driving at 20 m/s
    for (let i = 120; i < 150; i++) {
      lat -= 20 / 111_139;
      samples.push({ latitude: lat, longitude: 36.8219, speed: 20, timestamp: start + i * 1000, accuracy: 8 });
    }

    const stops = detectStationaryStops(samples);
    assert.strictEqual(stops.length, 1);
    assert.ok(stops[0].durationSeconds >= 88);

    const metrics = computeTripMetrics(samples, start, start + 150_000, []);
    assert.strictEqual(metrics.durationSeconds, 150);
    assert.ok(metrics.movingTimeSeconds <= 62, 'Stop duration must be excluded from moving time');
    assert.ok(metrics.avgSpeedKmh > metrics.overallAvgSpeedKmh);
  });
});
