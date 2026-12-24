export type DistanceUnit = 'km' | 'miles';

export type Language = 'en' | 'ca' | 'he';

export type GameMode =
  | 'world'
  | 'catalonia'
  | 'catalonia-comarques'
  | 'israel-municipalities';

export type CardinalDirection =
  | 'N'
  | 'NE'
  | 'E'
  | 'SE'
  | 'S'
  | 'SW'
  | 'W'
  | 'NW';

export type CardinalDirectionName =
  | 'North'
  | 'NorthEast'
  | 'East'
  | 'SouthEast'
  | 'South'
  | 'SouthWest'
  | 'West'
  | 'NorthWest';

export type GameStatus = 'playing' | 'won' | 'lost';

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;

export interface Country {
  code: string;
  name: string;
  latitude: number;
  longitude: number;
  continent: string;
  aliases?: string[];
  translations?: {
    ca?: string;
    he?: string;
    [lang: string]: string | undefined;
  };
  featured?: boolean;
  /**
   * Difficulty ranking from 1 (easiest / most popular & populous) to 5 (hardest / least known).
   */
  difficulty?: DifficultyLevel;
}

export interface CountryGuesserOptions {
  /**
   * Optional target country name or ISO/nation code (supports English, Catalan, and Hebrew).
   * If omitted, a random country/nation from the dataset is selected.
   */
  targetCountry?: string;
  /**
   * Optional maximum number of guess tries allowed.
   * If omitted, the player can keep guessing until they find the right country.
   */
  maxGuessTries?: number;
  /**
   * Distance unit for calculations ('km' or 'miles'). Defaults to 'km'.
   */
  unit?: DistanceUnit;
  /**
   * Output language for country display names and relative position descriptions ('en' | 'ca' | 'he').
   * Defaults to 'en'.
   */
  language?: Language;
  /**
   * Game dataset mode:
   * - 'world' (default): 204 countries & nations
   * - 'catalonia': 947 official municipalities of Catalonia
   * - 'catalonia-comarques': 43 official comarques of Catalonia
   * - 'israel-municipalities': 84 well-known cities & towns of Israel
   */
  mode?: GameMode;
  /**
   * Optional maximum distance in km used to scale proximity percentage
   * (defaults to Earth's half-circumference in 'world', ~312 km in 'catalonia',
   * ~275 km in 'catalonia-comarques', and ~420 km in 'israel-municipalities').
   */
  maxDistanceKm?: number;
  /**
   * Optional difficulty filter (levels 1 to 5).
   * If omitted, empty ([]), or containing all 5 levels, all entries are used.
   * Otherwise only entries matching the selected difficulty levels are used.
   */
  difficulties?: DifficultyLevel[];
  /**
   * Optional custom dataset of countries/nations/municipalities. Defaults to the selected mode's built-in dataset.
   */
  countries?: Country[];
}

export interface RelativePosition {
  /** Short compass code, e.g. 'NW', or null when exact match */
  direction: CardinalDirection | null;
  /** Full compass direction name in English, e.g. 'NorthWest', or null when exact match */
  directionName: CardinalDirectionName | null;
  /** Localized compass direction label for the configured language, or null when exact match */
  directionLabel?: string | null;
  /** Initial bearing in degrees (0-360, clockwise from North) from guessedCountry to targetCountry */
  bearingDegrees: number | null;
  /** Human-readable relative position description in the configured language */
  description: string;
}

export interface GuessResult {
  guessNumber: number;
  guessedCountry: Country;
  guessedDisplayName: string;
  language: Language;
  isCorrect: boolean;
  distance: number;
  unit: DistanceUnit;
  relativePosition: RelativePosition;
  /** Proximity score from 0 (antipode) to 100 (exact match) */
  proximityPercentage: number;
  remainingTries: number | null;
  status: GameStatus;
  timestamp: string;
}

export interface GuessEventPayload {
  type: 'guess';
  result: GuessResult;
  attempts: GuessResult[];
  status: GameStatus;
}

export interface WinEventPayload {
  type: 'win';
  targetCountry: Country;
  winningGuess: GuessResult;
  totalTries: number;
  attempts: GuessResult[];
  timestamp: string;
}

export interface LoseEventPayload {
  type: 'lose';
  targetCountry: Country;
  finalGuess: GuessResult;
  totalTries: number;
  maxGuessTries: number;
  attempts: GuessResult[];
  timestamp: string;
}

export type GameEventMap = {
  guess: GuessEventPayload;
  win: WinEventPayload;
  lose: LoseEventPayload;
};

export type GameEventType = keyof GameEventMap;
export type GameEventListener<K extends GameEventType> = (payload: GameEventMap[K]) => void;
