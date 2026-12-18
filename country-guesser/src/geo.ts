import type {
  CardinalDirection,
  CardinalDirectionName,
  Country,
  DistanceUnit,
  RelativePosition,
} from './types.js';

const EARTH_RADIUS_KM = 6371;
const KM_TO_MILES = 0.621371192237334;
const MAX_EARTH_SURFACE_DISTANCE_KM = Math.PI * EARTH_RADIUS_KM; // ~20,015.09 km

const COMPASS_SECTORS: Array<{
  code: CardinalDirection;
  name: CardinalDirectionName;
}> = [
  { code: 'N', name: 'North' },
  { code: 'NE', name: 'NorthEast' },
  { code: 'E', name: 'East' },
  { code: 'SE', name: 'SouthEast' },
  { code: 'S', name: 'South' },
  { code: 'SW', name: 'SouthWest' },
  { code: 'W', name: 'West' },
  { code: 'NW', name: 'NorthWest' },
];

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

/**
 * Calculates great-circle Haversine distance in kilometers between two coordinates.
 */
export function calculateDistanceKm(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
): number {
  if (fromLat === toLat && fromLon === toLon) {
    return 0;
  }

  const dLat = toRadians(toLat - fromLat);
  const dLon = toRadians(toLon - fromLon);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(fromLat)) *
      Math.cos(toRadians(toLat)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Converts kilometers to the requested unit ('km' or 'miles'), rounded cleanly.
 */
export function formatDistance(distanceKm: number, unit: DistanceUnit): number {
  const value = unit === 'miles' ? distanceKm * KM_TO_MILES : distanceKm;
  return Math.round(value * 10) / 10;
}

/**
 * Calculates initial compass bearing (0-360 degrees) from `from` coordinate to `to` coordinate.
 */
export function calculateBearingDegrees(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
): number {
  const phi1 = toRadians(fromLat);
  const phi2 = toRadians(toLat);
  const lambda1 = toRadians(fromLon);
  const lambda2 = toRadians(toLon);

  const y = Math.sin(lambda2 - lambda1) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(lambda2 - lambda1);

  const theta = Math.atan2(y, x);
  return ((toDegrees(theta) % 360) + 360) % 360;
}

/**
 * Computes relative position of targetCountry with respect to guessedCountry.
 * Example: "Target is NorthWest of Catalonia"
 */
export function calculateRelativePosition(
  guessedCountry: Country,
  targetCountry: Country,
): RelativePosition {
  if (guessedCountry.code === targetCountry.code) {
    return {
      direction: null,
      directionName: null,
      bearingDegrees: null,
      description: `${targetCountry.name} is an exact match`,
    };
  }

  const bearing = calculateBearingDegrees(
    guessedCountry.latitude,
    guessedCountry.longitude,
    targetCountry.latitude,
    targetCountry.longitude,
  );

  const sectorIndex = Math.round(bearing / 45) % 8;
  const sector = COMPASS_SECTORS[sectorIndex];

  return {
    direction: sector.code,
    directionName: sector.name,
    bearingDegrees: Math.round(bearing * 10) / 10,
    description: `Target country is ${sector.name} of ${guessedCountry.name}`,
  };
}

/**
 * Calculates proximity percentage (0 to 100) based on distance relative to Earth's half-circumference.
 */
export function calculateProximityPercentage(distanceKm: number, isExactMatch: boolean): number {
  if (isExactMatch || distanceKm <= 0) {
    return 100;
  }

  const ratio = 1 - distanceKm / MAX_EARTH_SURFACE_DISTANCE_KM;
  const percentage = Math.max(0, Math.min(100, Math.round(ratio * 1000) / 10));
  // Avoid rounding a near-match non-exact guess up to 100%
  return percentage >= 100 ? 99.9 : percentage;
}
