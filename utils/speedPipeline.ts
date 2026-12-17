/**
 * Speed, Distance, and Auto-Pause Pipeline
 *
 * Pure, deterministic telemetry filtering:
 * - Uses latest good Doppler speed (coords.speed in m/s) immediately without a 3-fix gate.
 * - If coords.speed is null or negative on a good fix, falls back to distance/dt between
 *   the last two good positions (when accuracy <= 25 m).
 * - If a fix is weak/missing, holds the last good speed for up to 2,000 ms, then returns null ('—').
 * - No accelerometer variance stationary rule (steady highway cruising has ~0 acceleration).
 * - Auto-pause with hysteresis:
 *     Enter: speed < 1.5 m/s AND window displacement < max(accuracy, 8 m) for 15 s continuously.
 *     Exit:  speed > 3.0 m/s OR displacement > 15 m.
 *     Never auto-pause while Doppler speed > 3.0 m/s.
 * - Keeps recording fixes during auto-pause; movingTime accumulates intervals where speed > 1.5 m/s.
 */

/** Distance between two lat/lon points in metres (Haversine) */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6_371_000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const GPS_ACCURACY_THRESHOLD_M = 25; // Accept fix only if <= 25m
export const GPS_EXCELLENT_ACCURACY_M = 10; // <= 10m is "Good"
export const SPEED_HOLD_TIMEOUT_MS = 2_000; // Hold last good speed up to 2s on weak fix
export const MOVING_SPEED_THRESHOLD_MS = 1.5; // > 1.5 m/s counts toward moving time
export const AUTO_PAUSE_ENTER_SPEED_MS = 1.5;
export const AUTO_PAUSE_EXIT_SPEED_MS = 3.0;
export const AUTO_PAUSE_ENTER_DURATION_MS = 15_000;
export const AUTO_PAUSE_EXIT_DISPLACEMENT_M = 15;
export const AUTO_PAUSE_WINDOW_DISPLACEMENT_FLOOR_M = 8;

export type GpsQuality = 'acquiring' | 'good' | 'weak';

export interface RawGpsFix {
  latitude: number;
  longitude: number;
  speed: number | null; // m/s Doppler
  accuracy: number | null; // meters
  timestamp: number; // epoch ms
  heading?: number | null;
}

export interface SpeedPipelineOutput {
  /** Speed to display in km/h. null means "Acquiring" / dash ('—') */
  displaySpeedKmh: number | null;
  /** Raw Doppler (or fallback) speed converted to km/h */
  rawSpeedKmh: number;
  /** Filtered speed in km/h */
  filteredSpeedKmh: number;
  /** Filtered speed in m/s */
  filteredSpeedMs: number;
  /** Current GPS quality status */
  quality: GpsQuality;
  /** True if vehicle is below moving threshold or auto-paused */
  isStationary: boolean;
  /** Auto-pause hysteresis state */
  isAutoPaused: boolean;
  /** Human-readable reason for current auto-pause state / last transition */
  autoPauseReason: string;
  /** Number of consecutive valid fixes under threshold */
  consecutiveGoodFixes: number;
  /** Distance added by this fix (meters) */
  distanceIncrementMeters: number;
  /** Total cumulative distance (meters) */
  totalDistanceMeters: number;
  /** Cumulative moving time (seconds, intervals where speed > 1.5 m/s) */
  movingTimeSeconds: number;
  /** Session top speed (km/h) */
  topSpeedKmh: number;
  /** Accuracy of last fix in meters */
  accuracy: number | null;
  /** Timestamp of last fix */
  timestamp: number;
}

interface PositionSample {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export class SpeedPipeline {
  private consecutiveGoodFixes = 0;
  private filteredSpeedMs = 0;
  private lastGoodSpeedMs: number | null = null;
  private lastGoodFixTimestamp = 0;
  private lastGoodPosition: PositionSample | null = null;
  private totalDistanceMeters = 0;
  private topSpeedKmh = 0;
  private movingTimeMs = 0;
  private lastSampleTimestamp: number | null = null;

  // Auto-pause hysteresis state
  private isAutoPaused = false;
  private autoPauseReason = 'Initializing';
  private lowSpeedWindowStartMs: number | null = null;
  private lowSpeedAnchor: PositionSample | null = null;
  private pauseAnchor: PositionSample | null = null;

  private readonly emaAlpha = 0.35;

  public processFix(fix: RawGpsFix): SpeedPipelineOutput {
    const accuracy = fix.accuracy;
    const isGoodFix =
      accuracy !== null &&
      accuracy !== undefined &&
      accuracy > 0 &&
      accuracy <= GPS_ACCURACY_THRESHOLD_M;

    if (!isGoodFix) {
      this.consecutiveGoodFixes = 0;
      const quality: GpsQuality =
        accuracy !== null && accuracy !== undefined && accuracy > GPS_ACCURACY_THRESHOLD_M
          ? 'weak'
          : 'acquiring';

      const canHoldLastSpeed =
        this.lastGoodSpeedMs !== null &&
        this.lastGoodFixTimestamp > 0 &&
        fix.timestamp - this.lastGoodFixTimestamp <= SPEED_HOLD_TIMEOUT_MS;

      if (canHoldLastSpeed && this.lastGoodSpeedMs !== null) {
        const heldMs = this.lastGoodSpeedMs;
        const heldKmh = heldMs * 3.6;
        return {
          displaySpeedKmh: Math.round(heldKmh),
          rawSpeedKmh: Number(heldKmh.toFixed(1)),
          filteredSpeedKmh: Number(heldKmh.toFixed(1)),
          filteredSpeedMs: Number(heldMs.toFixed(2)),
          quality,
          isStationary: heldMs < MOVING_SPEED_THRESHOLD_MS,
          isAutoPaused: this.isAutoPaused,
          autoPauseReason: this.autoPauseReason,
          consecutiveGoodFixes: 0,
          distanceIncrementMeters: 0,
          totalDistanceMeters: Number(this.totalDistanceMeters.toFixed(1)),
          movingTimeSeconds: Math.round(this.movingTimeMs / 1000),
          topSpeedKmh: Number(this.topSpeedKmh.toFixed(1)),
          accuracy: accuracy ?? null,
          timestamp: fix.timestamp,
        };
      }

      return {
        displaySpeedKmh: null,
        rawSpeedKmh: 0,
        filteredSpeedKmh: 0,
        filteredSpeedMs: 0,
        quality,
        isStationary: true,
        isAutoPaused: this.isAutoPaused,
        autoPauseReason: this.autoPauseReason,
        consecutiveGoodFixes: 0,
        distanceIncrementMeters: 0,
        totalDistanceMeters: Number(this.totalDistanceMeters.toFixed(1)),
        movingTimeSeconds: Math.round(this.movingTimeMs / 1000),
        topSpeedKmh: Number(this.topSpeedKmh.toFixed(1)),
        accuracy: accuracy ?? null,
        timestamp: fix.timestamp,
      };
    }

    // Good fix
    this.consecutiveGoodFixes += 1;
    const quality: GpsQuality = accuracy <= GPS_EXCELLENT_ACCURACY_M ? 'good' : 'weak';

    // 1. Speed resolution: prefer Doppler coords.speed; if null/negative, fall back to distance/dt
    const hasDopplerSpeed =
      fix.speed !== null && fix.speed !== undefined && Number.isFinite(fix.speed) && fix.speed >= 0;

    let rawSpeedMs = 0;
    if (hasDopplerSpeed) {
      rawSpeedMs = fix.speed as number;
    } else if (this.lastGoodPosition) {
      const dtSec = (fix.timestamp - this.lastGoodPosition.timestamp) / 1000;
      if (dtSec > 0) {
        const distM = calculateDistanceMeters(
          this.lastGoodPosition.latitude,
          this.lastGoodPosition.longitude,
          fix.latitude,
          fix.longitude,
        );
        const impliedMs = distM / dtSec;
        // Guard against impossible teleport spikes (> 150 m/s = 540 km/h)
        rawSpeedMs = impliedMs <= 150 ? impliedMs : 0;
      }
    }

    const rawSpeedKmh = rawSpeedMs * 3.6;

    // 2. Light EMA smoothing with transient spike rate limit
    if (this.lastGoodFixTimestamp === 0 || (this.consecutiveGoodFixes === 2 && this.filteredSpeedMs === 0 && !hasDopplerSpeed)) {
      this.filteredSpeedMs = rawSpeedMs;
    } else {
      const diff = rawSpeedMs - this.filteredSpeedMs;
      const rateLimited =
        Math.abs(diff) > 5.0 ? this.filteredSpeedMs + Math.sign(diff) * 5.0 : rawSpeedMs;
      this.filteredSpeedMs =
        this.emaAlpha * rateLimited + (1 - this.emaAlpha) * this.filteredSpeedMs;
    }

    // Small deadband only below 0.5 m/s (~1.8 km/h) so parked jitter reads 0
    const effectiveSpeedMs = this.filteredSpeedMs < 0.5 ? 0 : this.filteredSpeedMs;
    const effectiveSpeedKmh = effectiveSpeedMs * 3.6;
    const displaySpeedKmh = Math.round(effectiveSpeedKmh);

    this.lastGoodSpeedMs = effectiveSpeedMs;
    this.lastGoodFixTimestamp = fix.timestamp;

    // 3. Distance accumulation: always count good displacement (never dropped by auto-pause)
    let distanceIncrementMeters = 0;
    if (this.lastGoodPosition) {
      const displacement = calculateDistanceMeters(
        this.lastGoodPosition.latitude,
        this.lastGoodPosition.longitude,
        fix.latitude,
        fix.longitude,
      );
      const dtSec = Math.max(0.001, (fix.timestamp - this.lastGoodPosition.timestamp) / 1000);
      const minDisplacement = Math.max(10, accuracy);
      const impliedSpeed = displacement / dtSec;

      if (displacement > minDisplacement && impliedSpeed <= 150) {
        distanceIncrementMeters = displacement;
        this.totalDistanceMeters += displacement;
        this.lastGoodPosition = {
          latitude: fix.latitude,
          longitude: fix.longitude,
          timestamp: fix.timestamp,
        };
      }
    } else {
      this.lastGoodPosition = {
        latitude: fix.latitude,
        longitude: fix.longitude,
        timestamp: fix.timestamp,
      };
    }

    // 4. Moving time accumulation (intervals where speed > 1.5 m/s)
    if (this.lastSampleTimestamp !== null && fix.timestamp > this.lastSampleTimestamp) {
      const dtMs = fix.timestamp - this.lastSampleTimestamp;
      if (effectiveSpeedMs > MOVING_SPEED_THRESHOLD_MS || rawSpeedMs > MOVING_SPEED_THRESHOLD_MS) {
        this.movingTimeMs += dtMs;
      }
    }
    this.lastSampleTimestamp = fix.timestamp;

    // 5. Auto-pause hysteresis
    this.updateAutoPause(fix, accuracy, rawSpeedMs, effectiveSpeedMs);

    // 6. Top speed
    if (displaySpeedKmh > this.topSpeedKmh) {
      this.topSpeedKmh = displaySpeedKmh;
    }

    const isStationary = this.isAutoPaused || effectiveSpeedMs < MOVING_SPEED_THRESHOLD_MS;

    return {
      displaySpeedKmh,
      rawSpeedKmh: Number(rawSpeedKmh.toFixed(1)),
      filteredSpeedKmh: Number(effectiveSpeedKmh.toFixed(1)),
      filteredSpeedMs: Number(effectiveSpeedMs.toFixed(2)),
      quality,
      isStationary,
      isAutoPaused: this.isAutoPaused,
      autoPauseReason: this.autoPauseReason,
      consecutiveGoodFixes: this.consecutiveGoodFixes,
      distanceIncrementMeters: Number(distanceIncrementMeters.toFixed(1)),
      totalDistanceMeters: Number(this.totalDistanceMeters.toFixed(1)),
      movingTimeSeconds: Math.round(this.movingTimeMs / 1000),
      topSpeedKmh: Number(this.topSpeedKmh.toFixed(1)),
      accuracy,
      timestamp: fix.timestamp,
    };
  }

  private updateAutoPause(
    fix: RawGpsFix,
    accuracy: number,
    rawDopplerMs: number,
    effectiveSpeedMs: number,
  ): void {
    // Never auto-pause while Doppler speed > 3 m/s
    if (rawDopplerMs > AUTO_PAUSE_EXIT_SPEED_MS || effectiveSpeedMs > AUTO_PAUSE_EXIT_SPEED_MS) {
      if (this.isAutoPaused) {
        this.isAutoPaused = false;
        this.autoPauseReason = `Resumed: speed ${(Math.max(rawDopplerMs, effectiveSpeedMs) * 3.6).toFixed(1)} km/h (> 3 m/s)`;
      } else {
        this.autoPauseReason = 'Moving';
      }
      this.lowSpeedWindowStartMs = null;
      this.lowSpeedAnchor = null;
      this.pauseAnchor = null;
      return;
    }

    if (this.isAutoPaused) {
      // Check displacement exit condition (> 15 m from pause anchor)
      if (this.pauseAnchor) {
        const distFromPause = calculateDistanceMeters(
          this.pauseAnchor.latitude,
          this.pauseAnchor.longitude,
          fix.latitude,
          fix.longitude,
        );
        if (distFromPause > AUTO_PAUSE_EXIT_DISPLACEMENT_M) {
          this.isAutoPaused = false;
          this.autoPauseReason = `Resumed: moved ${distFromPause.toFixed(1)} m (> 15 m)`;
          this.lowSpeedWindowStartMs = null;
          this.lowSpeedAnchor = null;
          this.pauseAnchor = null;
        }
      }
      return;
    }

    // Currently active: check enter condition
    // speed < 1.5 m/s AND displacement over window < max(accuracy, 8 m) for 15 s continuously
    const windowThresholdM = Math.max(accuracy, AUTO_PAUSE_WINDOW_DISPLACEMENT_FLOOR_M);
    if (effectiveSpeedMs < AUTO_PAUSE_ENTER_SPEED_MS) {
      if (this.lowSpeedWindowStartMs === null || this.lowSpeedAnchor === null) {
        this.lowSpeedWindowStartMs = fix.timestamp;
        this.lowSpeedAnchor = {
          latitude: fix.latitude,
          longitude: fix.longitude,
          timestamp: fix.timestamp,
        };
      } else {
        const windowDist = calculateDistanceMeters(
          this.lowSpeedAnchor.latitude,
          this.lowSpeedAnchor.longitude,
          fix.latitude,
          fix.longitude,
        );
        if (windowDist >= windowThresholdM) {
          // Moved enough inside window — reset 15s timer from here
          this.lowSpeedWindowStartMs = fix.timestamp;
          this.lowSpeedAnchor = {
            latitude: fix.latitude,
            longitude: fix.longitude,
            timestamp: fix.timestamp,
          };
        } else if (fix.timestamp - this.lowSpeedWindowStartMs >= AUTO_PAUSE_ENTER_DURATION_MS) {
          this.isAutoPaused = true;
          this.pauseAnchor = {
            latitude: fix.latitude,
            longitude: fix.longitude,
            timestamp: fix.timestamp,
          };
          this.autoPauseReason = `Auto-paused: speed < 1.5 m/s & disp ${windowDist.toFixed(1)} m < ${windowThresholdM.toFixed(0)} m for 15s`;
        }
      }
    } else {
      this.lowSpeedWindowStartMs = null;
      this.lowSpeedAnchor = null;
      this.autoPauseReason = 'Moving';
    }
  }

  public reset(): void {
    this.consecutiveGoodFixes = 0;
    this.filteredSpeedMs = 0;
    this.lastGoodSpeedMs = null;
    this.lastGoodFixTimestamp = 0;
    this.lastGoodPosition = null;
    this.totalDistanceMeters = 0;
    this.topSpeedKmh = 0;
    this.movingTimeMs = 0;
    this.lastSampleTimestamp = null;
    this.isAutoPaused = false;
    this.autoPauseReason = 'Idle';
    this.lowSpeedWindowStartMs = null;
    this.lowSpeedAnchor = null;
    this.pauseAnchor = null;
  }

  public getStatus(): {
    consecutiveGoodFixes: number;
    totalDistanceMeters: number;
    topSpeedKmh: number;
    movingTimeSeconds: number;
    isAutoPaused: boolean;
    lastFixTimestamp: number;
  } {
    return {
      consecutiveGoodFixes: this.consecutiveGoodFixes,
      totalDistanceMeters: Number(this.totalDistanceMeters.toFixed(1)),
      topSpeedKmh: this.topSpeedKmh,
      movingTimeSeconds: Math.round(this.movingTimeMs / 1000),
      isAutoPaused: this.isAutoPaused,
      lastFixTimestamp: this.lastGoodFixTimestamp,
    };
  }
}
