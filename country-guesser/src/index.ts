import countriesData from './countries.json' with { type: 'json' };
import type { Country } from './types.js';

export { CountryGuesser } from './game.js';
export {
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
  DistanceUnit,
  GameEventListener,
  GameEventMap,
  GameEventType,
  GameStatus,
  GuessEventPayload,
  GuessResult,
  Language,
  LoseEventPayload,
  RelativePosition,
  WinEventPayload,
} from './types.js';

export const countries: Country[] = countriesData as Country[];
