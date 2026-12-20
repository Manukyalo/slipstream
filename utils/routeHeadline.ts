/**
 * Route Headline, Duration & Date Formatting Helpers
 *
 * Pure, unit-testable formatters for Story Cards and Recap List Cards.
 * - Never calls Date.now(); always formats from the run's saved startedAt.
 * - Never outputs "Unknown".
 */

const SHORT_MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * Format a run's startedAt timestamp as "5 Oct 2026".
 * Returns empty string if input is missing or invalid (never uses Date.now()).
 */
export function formatRunDate(startedAt?: string | number | null): string {
  if (startedAt === null || startedAt === undefined || startedAt === '') return '';
  const d = new Date(startedAt);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * Format total elapsed duration (Start tap -> End tap, including stops)
 * as "Xhrs Ymin", dropping zero parts and using "1hr" for exactly one hour.
 */
export function formatHeadlineDuration(totalSeconds: number): string {
  const safeSec = Math.max(0, Math.round(totalSeconds));
  const totalMinutes = Math.floor(safeSec / 60);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  if (hours === 0) {
    return `${Math.max(1, mins)}min`;
  }

  const hrLabel = hours === 1 ? '1hr' : `${hours}hrs`;
  if (mins === 0) {
    return hrLabel;
  }
  return `${hrLabel} ${mins}min`;
}

/**
 * Deduplicate consecutive identical place names while preserving order.
 */
export function buildUniqueConsecutiveChain(places: Array<string | null | undefined>): string[] {
  const result: string[] = [];
  for (const raw of places) {
    const trimmed = raw?.trim();
    if (!trimmed || trimmed.toLowerCase() === 'unknown') continue;
    if (result.length === 0 || result[result.length - 1].toLowerCase() !== trimmed.toLowerCase()) {
      result.push(trimmed);
    }
  }
  return result;
}

/**
 * Pick up to `maxCount` evenly spaced items from an array.
 */
function pickSignificantMiddle(middle: string[], maxCount: number): string[] {
  if (middle.length <= maxCount) return middle;
  const picked: string[] = [];
  for (let i = 0; i < maxCount; i++) {
    const idx = Math.floor(((i + 0.5) * middle.length) / maxCount);
    const candidate = middle[idx];
    if (candidate && !picked.includes(candidate)) {
      picked.push(candidate);
    }
  }
  return picked.slice(0, maxCount);
}

/**
 * Build the optional "via Town1 • Town2 • Town3" line for long trips (> 50 km).
 */
export function formatViaTowns(routeChain: string[], distanceMeters: number): string | null {
  if (distanceMeters <= 50_000 || routeChain.length < 3) return null;
  const middle = routeChain.slice(1, -1);
  if (middle.length === 0) return null;
  const selected = pickSignificantMiddle(middle, 3);
  return `via ${selected.join(' • ')}`;
}

/**
 * Format the town chain with arrows for display (3+ towns; >5 towns => first + 3 middle + last).
 */
export function formatRouteChainArrows(routeChain: string[]): string | null {
  if (routeChain.length < 3) return null;
  if (routeChain.length <= 5) {
    return routeChain.join(' → ');
  }
  const first = routeChain[0];
  const last = routeChain[routeChain.length - 1];
  const middle = pickSignificantMiddle(routeChain.slice(1, -1), 3);
  return [first, ...middle, last].join(' → ');
}

export interface RouteHeadlineInput {
  startPlace?: string | null;
  endPlace?: string | null;
  routeChain?: string[];
  durationSeconds: number;
  distanceMeters?: number;
}

/**
 * Build the canonical route summary headline:
 * - Different start & end: "{Start town} – {End town}  {duration}"
 * - Same start & end: "{Town} loop  {duration}" (or "{Town}  {duration}" for < 500m)
 * - No resolved towns yet: "Drive  {duration}" (never "Unknown")
 */
export function buildRouteHeadline(input: RouteHeadlineInput): string {
  const duration = formatHeadlineDuration(input.durationSeconds);
  const chain = input.routeChain?.length ? input.routeChain : [];
  const start = (input.startPlace?.trim() || chain[0] || '').trim();
  const end = (input.endPlace?.trim() || chain[chain.length - 1] || '').trim();

  if (start && end) {
    if (start.toLowerCase() === end.toLowerCase()) {
      const isLoop = (input.distanceMeters ?? 0) >= 500;
      return isLoop ? `${start} loop  ${duration}` : `${start}  ${duration}`;
    }
    return `${start} – ${end}  ${duration}`;
  }

  if (start) {
    return `${start}  ${duration}`;
  }

  return `Drive  ${duration}`;
}
