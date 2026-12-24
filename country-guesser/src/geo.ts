import type {
  CardinalDirection,
  CardinalDirectionName,
  Country,
  DistanceUnit,
  GameMode,
  Language,
  RelativePosition,
} from './types.js';

const EARTH_RADIUS_KM = 6371;
const KM_TO_MILES = 0.621371192237334;
const MAX_EARTH_SURFACE_DISTANCE_KM = Math.PI * EARTH_RADIUS_KM; // ~20,015.09 km
export const CATALONIA_MAX_DISTANCE_KM = 312; // ~311.6 km Portbou <-> la Sénia
export const CATALONIA_COMARQUES_MAX_DISTANCE_KM = 275; // ~273.9 km Alt Empordà <-> Montsià
export const ISRAEL_MAX_DISTANCE_KM = 420; // ~418.1 km Eilat <-> Metula

const COMPASS_SECTORS: Array<{
  code: CardinalDirection;
  name: CardinalDirectionName;
  labels: Record<Language, string>;
  phrases: {
    ca: string;
    he: string;
  };
}> = [
  { code: 'N', name: 'North', labels: { en: 'North', ca: 'Nord', he: 'צפון' }, phrases: { ca: 'al nord', he: 'מצפון' } },
  { code: 'NE', name: 'NorthEast', labels: { en: 'NorthEast', ca: 'Nord-est', he: 'צפון-מזרח' }, phrases: { ca: 'al nord-est', he: 'מצפון-מזרח' } },
  { code: 'E', name: 'East', labels: { en: 'East', ca: 'Est', he: 'מזרח' }, phrases: { ca: "a l'est", he: 'ממזרח' } },
  { code: 'SE', name: 'SouthEast', labels: { en: 'SouthEast', ca: 'Sud-est', he: 'דרום-מזרח' }, phrases: { ca: 'al sud-est', he: 'מדרום-מזרח' } },
  { code: 'S', name: 'South', labels: { en: 'South', ca: 'Sud', he: 'דרום' }, phrases: { ca: 'al sud', he: 'מדרום' } },
  { code: 'SW', name: 'SouthWest', labels: { en: 'SouthWest', ca: 'Sud-oest', he: 'דרום-מערב' }, phrases: { ca: 'al sud-oest', he: 'מדרום-מערב' } },
  { code: 'W', name: 'West', labels: { en: 'West', ca: 'Oest', he: 'מערב' }, phrases: { ca: "a l'oest", he: 'ממערב' } },
  { code: 'NW', name: 'NorthWest', labels: { en: 'NorthWest', ca: 'Nord-oest', he: 'צפון-מערב' }, phrases: { ca: 'al nord-oest', he: 'מצפון-מערב' } },
];

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

function formatCatalanOf(name: string): string {
  const first = name.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (/^[aeiouh]/.test(first)) {
    return `d'${name}`;
  }
  return `de ${name}`;
}

/**
 * Returns the localized display name for a country/nation in the requested language.
 */
export function getLocalizedCountryName(country: Country, language: Language = 'en'): string {
  if (language === 'en') {
    return country.name;
  }
  return country.translations?.[language] ?? country.name;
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
 */
export function calculateRelativePosition(
  guessedCountry: Country,
  targetCountry: Country,
  language: Language = 'en',
  mode: GameMode = 'world',
): RelativePosition {
  const guessedName = getLocalizedCountryName(guessedCountry, language);
  const targetName = getLocalizedCountryName(targetCountry, language);

  if (guessedCountry.code === targetCountry.code) {
    const description =
      language === 'ca'
        ? `${targetName} és una coincidència exacta`
        : language === 'he'
          ? `${targetName} היא התאמה מדויקת`
          : `${targetName} is an exact match`;

    return {
      direction: null,
      directionName: null,
      directionLabel: null,
      bearingDegrees: null,
      description,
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

  const subject =
    mode === 'catalonia-comarques'
      ? { en: 'Target comarca', ca: 'La comarca objectiu', he: 'המחוז המבוקש נמצא' }
      : mode === 'catalonia' || mode === 'israel-municipalities'
        ? { en: 'Target municipality', ca: 'El municipi objectiu', he: 'היישוב המבוקש נמצא' }
        : { en: 'Target country', ca: 'El país objectiu', he: 'מדינת היעד נמצאת' };

  const description =
    language === 'ca'
      ? `${subject.ca} és ${sector.phrases.ca} ${formatCatalanOf(guessedName)}`
      : language === 'he'
        ? `${subject.he} ${sector.phrases.he} ל${guessedName}`
        : `${subject.en} is ${sector.name} of ${guessedName}`;

  return {
    direction: sector.code,
    directionName: sector.name,
    directionLabel: sector.labels[language],
    bearingDegrees: Math.round(bearing * 10) / 10,
    description,
  };
}

/**
 * Calculates proximity percentage (0 to 100) based on distance relative to maxDistanceKm
 * (defaults to Earth's half-circumference ~20,015 km).
 */
export function calculateProximityPercentage(
  distanceKm: number,
  isExactMatch: boolean,
  maxDistanceKm: number = MAX_EARTH_SURFACE_DISTANCE_KM,
): number {
  if (isExactMatch || distanceKm <= 0) {
    return 100;
  }

  const safeMax = maxDistanceKm > 0 ? maxDistanceKm : MAX_EARTH_SURFACE_DISTANCE_KM;
  const ratio = 1 - distanceKm / safeMax;
  const percentage = Math.max(0, Math.min(100, Math.round(ratio * 1000) / 10));
  // Avoid rounding a near-match non-exact guess up to 100%
  return percentage >= 100 ? 99.9 : percentage;
}
