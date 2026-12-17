/**
 * Road Drive Longitudinal G-Force Processor
 *
 * - Uses gravity-removed linear acceleration (DeviceMotion `acceleration`)
 *   projected onto direction of travel using GPS heading (`projectForwardG`).
 * - Low-pass filtered to damp road/cabin vibration.
 * - Active only when speed is valid, recording is active and not paused, and speed > 10 km/h.
 * - Clamps to ±1.2 G and ignores spikes above ±1.2 G.
 * - Labels BRAKE only when deceleration stays below -0.15 G for at least 300 ms.
 */

const STANDARD_GRAVITY_MPS2 = 9.80665;

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function projectAlongTravel(
  accel: Vec3,
  deviceHeadingDeg?: number | null,
  gpsCourseDeg?: number | null,
): number {
  if (
    typeof deviceHeadingDeg === 'number' &&
    typeof gpsCourseDeg === 'number' &&
    !Number.isNaN(deviceHeadingDeg) &&
    !Number.isNaN(gpsCourseDeg)
  ) {
    const deltaRad = ((gpsCourseDeg - deviceHeadingDeg) * Math.PI) / 180;
    return (accel.y * Math.cos(deltaRad) + accel.x * Math.sin(deltaRad)) / STANDARD_GRAVITY_MPS2;
  }
  const mag = Math.sqrt(accel.x * accel.x + accel.y * accel.y + accel.z * accel.z);
  return mag / STANDARD_GRAVITY_MPS2;
}

export const G_FORCE_MIN_SPEED_KMH = 10;
export const G_FORCE_MAX_ABS_G = 1.2;
export const G_FORCE_BRAKE_THRESHOLD_G = -0.15;
export const G_FORCE_BRAKE_MIN_DURATION_MS = 300;
export const G_FORCE_LOW_PASS_ALPHA = 0.2;

export interface GForceInput {
  acceleration: Vec3 | null;
  timestampMs: number;
  speedKmh: number | null;
  isRecording: boolean;
  isPaused: boolean;
  gpsHeadingDeg: number | null;
  deviceHeadingDeg?: number | null;
}

export interface GForceOutput {
  /** Filtered, clamped longitudinal G, or 0 when gated off */
  longitudinalG: number;
  /** True only if deceleration < -0.15 G for >= 300 ms */
  isBraking: boolean;
  /** Raw projected G before low-pass filter (for diagnostics) */
  rawProjectedG: number | null;
  /** Peak positive acceleration G recorded this trip (<= 1.2) */
  peakAccelG: number;
  /** Peak braking G magnitude recorded this trip (<= 0, >= -1.2) */
  peakBrakeG: number;
}

export class GForceProcessor {
  private filteredG = 0;
  private brakeStartMs: number | null = null;
  private isBraking = false;
  private peakAccelG = 0;
  private peakBrakeG = 0;

  public process(input: GForceInput): GForceOutput {
    const canCompute =
      input.isRecording &&
      !input.isPaused &&
      input.speedKmh !== null &&
      input.speedKmh > G_FORCE_MIN_SPEED_KMH &&
      input.acceleration !== null;

    if (!canCompute || !input.acceleration) {
      this.filteredG = 0;
      this.brakeStartMs = null;
      this.isBraking = false;
      return {
        longitudinalG: 0,
        isBraking: false,
        rawProjectedG: null,
        peakAccelG: Number(this.peakAccelG.toFixed(2)),
        peakBrakeG: Number(this.peakBrakeG.toFixed(2)),
      };
    }

    const rawProjectedG = projectAlongTravel(
      input.acceleration,
      input.deviceHeadingDeg ?? input.gpsHeadingDeg,
      input.gpsHeadingDeg,
    );

    // Ignore spikes above ±1.2 G
    if (!Number.isFinite(rawProjectedG) || Math.abs(rawProjectedG) > G_FORCE_MAX_ABS_G) {
      return {
        longitudinalG: Number(this.filteredG.toFixed(2)),
        isBraking: this.isBraking,
        rawProjectedG: Number.isFinite(rawProjectedG) ? Number(rawProjectedG.toFixed(3)) : null,
        peakAccelG: Number(this.peakAccelG.toFixed(2)),
        peakBrakeG: Number(this.peakBrakeG.toFixed(2)),
      };
    }

    const nextG = G_FORCE_LOW_PASS_ALPHA * rawProjectedG + (1 - G_FORCE_LOW_PASS_ALPHA) * this.filteredG;
    this.filteredG = Math.max(-G_FORCE_MAX_ABS_G, Math.min(G_FORCE_MAX_ABS_G, nextG));

    if (this.filteredG < G_FORCE_BRAKE_THRESHOLD_G) {
      if (this.brakeStartMs === null) {
        this.brakeStartMs = input.timestampMs;
      }
      if (input.timestampMs - this.brakeStartMs >= G_FORCE_BRAKE_MIN_DURATION_MS) {
        this.isBraking = true;
      }
    } else {
      this.brakeStartMs = null;
      this.isBraking = false;
    }

    if (this.filteredG > this.peakAccelG) {
      this.peakAccelG = this.filteredG;
    }
    if (this.isBraking && this.filteredG < this.peakBrakeG) {
      this.peakBrakeG = this.filteredG;
    }

    return {
      longitudinalG: Number(this.filteredG.toFixed(2)),
      isBraking: this.isBraking,
      rawProjectedG: Number(rawProjectedG.toFixed(3)),
      peakAccelG: Number(this.peakAccelG.toFixed(2)),
      peakBrakeG: Number(this.peakBrakeG.toFixed(2)),
    };
  }

  public reset(): void {
    this.filteredG = 0;
    this.brakeStartMs = null;
    this.isBraking = false;
    this.peakAccelG = 0;
    this.peakBrakeG = 0;
  }
}
