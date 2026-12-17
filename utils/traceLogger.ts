/**
 * Drive Telemetry Trace Logger & CSV Serializer
 *
 * Records raw + filtered GPS fixes and state transitions during a drive
 * so real-world drives can be exported via the share sheet and replayed
 * in unit tests.
 */

export type TraceDriveState = 'acquiring' | 'recording' | 'auto-paused' | 'pit-stopped';

export interface TraceEntry {
  timestamp: number;
  lat: number;
  lng: number;
  speed: number | null;
  accuracy: number | null;
  bearing: number | null;
  filteredSpeed: number;
  state: TraceDriveState;
}

const CSV_HEADER = 'timestamp,lat,lng,speed,accuracy,bearing,filtered_speed,state';

export function serializeTraceToCsv(entries: TraceEntry[]): string {
  const rows = entries.map((e) =>
    [
      e.timestamp,
      e.lat.toFixed(7),
      e.lng.toFixed(7),
      e.speed !== null && e.speed !== undefined ? e.speed.toFixed(3) : '',
      e.accuracy !== null && e.accuracy !== undefined ? e.accuracy.toFixed(1) : '',
      e.bearing !== null && e.bearing !== undefined ? e.bearing.toFixed(1) : '',
      e.filteredSpeed.toFixed(2),
      e.state,
    ].join(','),
  );
  return [CSV_HEADER, ...rows].join('\n');
}
