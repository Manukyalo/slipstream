/**
 * Route Reverse Geocoding & Offline Place Cache
 *
 * - Resolves coordinates to town/locality names (city / subregion / district / region),
 *   plus optional specific place names for when privacy masking is OFF.
 * - Caches results in memory and AsyncStorage (~1.1 km grid) to avoid redundant calls.
 * - Stores raw coordinates when offline and resolves names automatically when online.
 * - Never returns "Unknown".
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { buildUniqueConsecutiveChain } from '@/utils/routeHeadline';

const GEOCODE_CACHE_PREFIX = 'slipstream_geocode_v1_';
const ROUTE_META_PREFIX = 'slipstream_route_meta_v1_';

export interface GeocodedPlace {
  town: string | null;
  exact: string | null;
}

export interface RouteWaypointCoord {
  lat: number;
  lng: number;
  kind: 'start' | 'sample' | 'stop' | 'end';
}

export interface TripRouteMetadata {
  startPlace: string | null;
  endPlace: string | null;
  startExactPlace: string | null;
  endExactPlace: string | null;
  routeChain: string[];
  pendingWaypoints?: RouteWaypointCoord[];
}

const memoryGeocodeCache = new Map<string, GeocodedPlace>();

function gridKey(lat: number, lng: number): string {
  return `${lat.toFixed(2)},${lng.toFixed(2)}`;
}

function cleanPlacePart(value?: string | null): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  if (lower === 'unknown' || lower === 'unnamed road' || /^\d+$/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function extractPlaceNames(entry: Location.LocationGeocodedAddress): GeocodedPlace {
  // Town / locality only: prefer city, then subregion/district, then region
  const town =
    cleanPlacePart(entry.city) ??
    cleanPlacePart(entry.subregion) ??
    cleanPlacePart(entry.district) ??
    cleanPlacePart(entry.region);

  // Specific place name (allowed only when 300m privacy toggle is OFF)
  const streetPart = cleanPlacePart(entry.name) ?? cleanPlacePart(entry.street);
  const exact =
    streetPart && town && streetPart.toLowerCase() !== town.toLowerCase()
      ? `${streetPart}, ${town}`
      : streetPart ?? town;

  return { town, exact };
}

export async function reverseGeocodePlace(lat: number, lng: number): Promise<GeocodedPlace> {
  const key = gridKey(lat, lng);
  const memHit = memoryGeocodeCache.get(key);
  if (memHit) return memHit;

  try {
    const cachedRaw = await AsyncStorage.getItem(`${GEOCODE_CACHE_PREFIX}${key}`);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as GeocodedPlace;
      memoryGeocodeCache.set(key, parsed);
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }

  try {
    const results = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng });
    if (results.length > 0) {
      const place = extractPlaceNames(results[0]);
      if (place.town || place.exact) {
        memoryGeocodeCache.set(key, place);
        AsyncStorage.setItem(`${GEOCODE_CACHE_PREFIX}${key}`, JSON.stringify(place)).catch(() => {});
      }
      return place;
    }
  } catch {
    // Offline or geocoder unavailable — caller keeps raw coordinates for later resolution
  }

  return { town: null, exact: null };
}

export async function resolveRouteMetadataFromWaypoints(
  waypoints: RouteWaypointCoord[],
): Promise<TripRouteMetadata> {
  if (waypoints.length === 0) {
    return {
      startPlace: null,
      endPlace: null,
      startExactPlace: null,
      endExactPlace: null,
      routeChain: [],
    };
  }

  const places = await Promise.all(waypoints.map((w) => reverseGeocodePlace(w.lat, w.lng)));
  const towns = places.map((p) => p.town);
  const routeChain = buildUniqueConsecutiveChain(towns);

  const first = places[0];
  const last = places[places.length - 1];
  const hasUnresolved = !first.town || !last.town;

  return {
    startPlace: first.town ?? routeChain[0] ?? null,
    endPlace: last.town ?? routeChain[routeChain.length - 1] ?? null,
    startExactPlace: first.exact,
    endExactPlace: last.exact,
    routeChain,
    pendingWaypoints: hasUnresolved ? waypoints : undefined,
  };
}

export async function saveTripRouteMetadata(
  tripKey: string,
  meta: TripRouteMetadata,
): Promise<void> {
  try {
    await AsyncStorage.setItem(`${ROUTE_META_PREFIX}${tripKey}`, JSON.stringify(meta));
  } catch {
    // Ignore storage write errors
  }
}

export async function loadTripRouteMetadata(
  tripKey: string,
): Promise<TripRouteMetadata | null> {
  try {
    const raw = await AsyncStorage.getItem(`${ROUTE_META_PREFIX}${tripKey}`);
    if (!raw) return null;
    return JSON.parse(raw) as TripRouteMetadata;
  } catch {
    return null;
  }
}
