import cataloniaComarquesData from './catalonia-comarques.json' with { type: 'json' };
import cataloniaData from './catalonia-municipalities.json' with { type: 'json' };
import countriesData from './countries.json' with { type: 'json' };
import israelData from './israel-municipalities.json' with { type: 'json' };
import type { Country } from './types.js';

export { CountryGuesser } from './game.js';
export {
  CATALONIA_COMARQUES_MAX_DISTANCE_KM,
  CATALONIA_MAX_DISTANCE_KM,
  ISRAEL_MAX_DISTANCE_KM,
  calculateBearingDegrees,
  calculateDistanceKm,
  calculateProximityPercentage,
  calculateRelativePosition,
  formatDistance,
  getLocalizedCountryName,
} from './geo.js';
export type {
  CardinalDirection,
  CardinalDirectionName,
  Country,
  CountryGuesserOptions,
  DifficultyLevel,
  DistanceUnit,
  GameEventListener,
  GameEventMap,
  GameEventType,
  GameMode,
  GameStatus,
  GuessEventPayload,
  GuessResult,
  Language,
  LoseEventPayload,
  RelativePosition,
  WinEventPayload,
} from './types.js';

export const countries: Country[] = countriesData as Country[];
export const cataloniaMunicipalities: Country[] = cataloniaData as Country[];
export const cataloniaComarques: Country[] = cataloniaComarquesData as Country[];
export const israelMunicipalities: Country[] = israelData as Country[];
