import defaultCataloniaComarques from './catalonia-comarques.json' with { type: 'json' };
import defaultCataloniaMunicipalities from './catalonia-municipalities.json' with { type: 'json' };
import defaultCountries from './countries.json' with { type: 'json' };
import defaultIsraelMunicipalities from './israel-municipalities.json' with { type: 'json' };
import {
  CATALONIA_COMARQUES_MAX_DISTANCE_KM,
  CATALONIA_MAX_DISTANCE_KM,
  ISRAEL_MAX_DISTANCE_KM,
  calculateDistanceKm,
  calculateProximityPercentage,
  calculateRelativePosition,
  formatDistance,
  getLocalizedCountryName,
} from './geo.js';
import type {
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
  WinEventPayload,
} from './types.js';

const SUPPORTED_LANGUAGES: ReadonlySet<Language> = new Set(['en', 'ca', 'he']);
const SUPPORTED_MODES: ReadonlySet<GameMode> = new Set([
  'world',
  'catalonia',
  'catalonia-comarques',
  'israel-municipalities',
]);

function normalizeKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’ʼ`]/g, "'")
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

export class CountryGuesser {
  private readonly mode: GameMode;
  private readonly maxDistanceKm: number | undefined;
  private readonly countries: Country[];
  private readonly difficulties: DifficultyLevel[];
  private readonly lookupMap: Map<string, Country>;
  private readonly targetCountry: Country;
  private readonly maxGuessTries: number | null;
  private unit: DistanceUnit;
  private language: Language;
  private status: GameStatus = 'playing';
  private attempts: GuessResult[] = [];
  private listeners: {
    [K in GameEventType]: Set<GameEventListener<K>>;
  } = {
    guess: new Set(),
    win: new Set(),
    lose: new Set(),
  };

  constructor(options: CountryGuesserOptions = {}) {
    this.mode = options.mode ?? 'world';
    if (!SUPPORTED_MODES.has(this.mode)) {
      throw new Error(
        "mode must be 'world', 'catalonia', 'catalonia-comarques', or 'israel-municipalities'.",
      );
    }

    if (options.maxDistanceKm !== undefined) {
      if (typeof options.maxDistanceKm !== 'number' || !Number.isFinite(options.maxDistanceKm) || options.maxDistanceKm <= 0) {
        throw new Error('maxDistanceKm must be a positive finite number when specified.');
      }
      this.maxDistanceKm = options.maxDistanceKm;
    } else {
      this.maxDistanceKm =
        this.mode === 'catalonia'
          ? CATALONIA_MAX_DISTANCE_KM
          : this.mode === 'catalonia-comarques'
            ? CATALONIA_COMARQUES_MAX_DISTANCE_KM
            : this.mode === 'israel-municipalities'
              ? ISRAEL_MAX_DISTANCE_KM
              : undefined;
    }

    const defaultDataset =
      this.mode === 'catalonia'
        ? (defaultCataloniaMunicipalities as Country[])
        : this.mode === 'catalonia-comarques'
          ? (defaultCataloniaComarques as Country[])
          : this.mode === 'israel-municipalities'
            ? (defaultIsraelMunicipalities as Country[])
            : (defaultCountries as Country[]);
    const baseDataset = options.countries ?? defaultDataset;
    if (!Array.isArray(baseDataset) || baseDataset.length === 0) {
      throw new Error('CountryGuesser requires a non-empty dataset array.');
    }

    let activeDifficulties: DifficultyLevel[] = [];
    if (options.difficulties !== undefined) {
      if (!Array.isArray(options.difficulties)) {
        throw new Error('difficulties must be an array of integers from 1 to 5.');
      }
      const deduped = new Set<DifficultyLevel>();
      for (const lvl of options.difficulties) {
        if (!Number.isInteger(lvl) || lvl < 1 || lvl > 5) {
          throw new Error('Each difficulty level must be an integer from 1 to 5.');
        }
        deduped.add(lvl as DifficultyLevel);
      }
      activeDifficulties = Array.from(deduped).sort((a, b) => a - b);
    }

    // If none (0) or all 5 levels are selected, use all entries.
    const filterByDifficulty = activeDifficulties.length > 0 && activeDifficulties.length < 5;
    this.difficulties = filterByDifficulty ? activeDifficulties : [];
    const allowedSet = filterByDifficulty ? new Set(activeDifficulties) : null;
    const dataset = allowedSet
      ? baseDataset.filter(
          (entry) => entry.difficulty !== undefined && allowedSet.has(entry.difficulty),
        )
      : baseDataset;

    if (dataset.length === 0) {
      throw new Error('No entries match the selected difficulty levels.');
    }

    this.countries = dataset.map((country) => ({ ...country }));
    this.lookupMap = new Map<string, Country>();

    for (const country of this.countries) {
      this.lookupMap.set(normalizeKey(country.code), country);
      this.lookupMap.set(normalizeKey(country.name), country);
      if (country.aliases) {
        for (const alias of country.aliases) {
          this.lookupMap.set(normalizeKey(alias), country);
        }
      }
      if (country.translations) {
        for (const translatedName of Object.values(country.translations)) {
          if (translatedName) {
            this.lookupMap.set(normalizeKey(translatedName), country);
          }
        }
      }
    }

    if (options.maxGuessTries !== undefined && options.maxGuessTries !== null) {
      if (!Number.isInteger(options.maxGuessTries) || options.maxGuessTries < 1) {
        throw new Error('maxGuessTries must be a positive integer when specified.');
      }
      this.maxGuessTries = options.maxGuessTries;
    } else {
      this.maxGuessTries = null;
    }

    this.unit = options.unit ?? 'km';
    if (this.unit !== 'km' && this.unit !== 'miles') {
      throw new Error("unit must be either 'km' or 'miles'.");
    }

    this.language = options.language ?? 'en';
    if (!SUPPORTED_LANGUAGES.has(this.language)) {
      throw new Error("language must be 'en', 'ca', or 'he'.");
    }

    if (options.targetCountry && options.targetCountry.trim().length > 0) {
      const matched = this.findCountry(options.targetCountry);
      if (!matched) {
        throw new Error(
          `Target country "${options.targetCountry}" was not found in the countries dataset.`,
        );
      }
      this.targetCountry = matched;
    } else {
      const randomIndex = Math.floor(Math.random() * this.countries.length);
      this.targetCountry = this.countries[randomIndex];
    }
  }

  /**
   * Submits a country/nation guess, calculates distance, relative direction, and proximity,
   * updates game status, and emits 'guess' (plus 'win' or 'lose' if terminal).
   */
  public guess(guessCountryInput: string): GuessResult {
    if (this.status === 'won') {
      throw new Error('This round is already won. Create a new CountryGuesser instance to play again.');
    }
    if (this.status === 'lost') {
      throw new Error(
        `Maximum guess tries (${this.maxGuessTries}) reached. You lost and cannot retry this round.`,
      );
    }

    if (!guessCountryInput || guessCountryInput.trim().length === 0) {
      throw new Error('guessCountry must be a non-empty country or nation name/code.');
    }

    const guessedCountry = this.findCountry(guessCountryInput);
    if (!guessedCountry) {
      throw new Error(`Country "${guessCountryInput}" was not found in the countries dataset.`);
    }

    const isCorrect = guessedCountry.code === this.targetCountry.code;
    const distanceKm = isCorrect
      ? 0
      : calculateDistanceKm(
          guessedCountry.latitude,
          guessedCountry.longitude,
          this.targetCountry.latitude,
          this.targetCountry.longitude,
        );

    const distance = formatDistance(distanceKm, this.unit);
    const relativePosition = calculateRelativePosition(
      guessedCountry,
      this.targetCountry,
      this.language,
      this.mode,
    );
    const proximityPercentage = calculateProximityPercentage(
      distanceKm,
      isCorrect,
      this.maxDistanceKm,
    );
    const guessNumber = this.attempts.length + 1;

    if (isCorrect) {
      this.status = 'won';
    } else if (this.maxGuessTries !== null && guessNumber >= this.maxGuessTries) {
      this.status = 'lost';
    }

    const remainingTries =
      this.maxGuessTries === null ? null : Math.max(0, this.maxGuessTries - guessNumber);

    const timestamp = new Date().toISOString();

    const result: GuessResult = {
      guessNumber,
      guessedCountry,
      guessedDisplayName: this.getCountryName(guessedCountry),
      language: this.language,
      isCorrect,
      distance,
      unit: this.unit,
      relativePosition,
      proximityPercentage,
      remainingTries,
      status: this.status,
      timestamp,
    };

    this.attempts.push(result);

    const guessPayload: GuessEventPayload = {
      type: 'guess',
      result,
      attempts: this.getAttempts(),
      status: this.status,
    };
    this.emit('guess', guessPayload);

    if (this.status === 'won') {
      const winPayload: WinEventPayload = {
        type: 'win',
        targetCountry: { ...this.targetCountry },
        winningGuess: result,
        totalTries: this.attempts.length,
        attempts: this.getAttempts(),
        timestamp,
      };
      this.emit('win', winPayload);
    } else if (this.status === 'lost' && this.maxGuessTries !== null) {
      const losePayload: LoseEventPayload = {
        type: 'lose',
        targetCountry: { ...this.targetCountry },
        finalGuess: result,
        totalTries: this.attempts.length,
        maxGuessTries: this.maxGuessTries,
        attempts: this.getAttempts(),
        timestamp,
      };
      this.emit('lose', losePayload);
    }

    return result;
  }

  /**
   * Registers an event listener for 'guess', 'win', or 'lose'.
   * Returns an unsubscribe function.
   */
  public on<K extends GameEventType>(event: K, listener: GameEventListener<K>): () => void {
    this.listeners[event].add(listener);
    return () => this.off(event, listener);
  }

  /**
   * Registers a one-time event listener for 'guess', 'win', or 'lose'.
   */
  public once<K extends GameEventType>(event: K, listener: GameEventListener<K>): () => void {
    const wrapper: GameEventListener<K> = (payload) => {
      this.off(event, wrapper);
      listener(payload);
    };
    return this.on(event, wrapper);
  }

  /**
   * Removes an event listener.
   */
  public off<K extends GameEventType>(event: K, listener: GameEventListener<K>): void {
    this.listeners[event].delete(listener);
  }

  private emit<K extends GameEventType>(event: K, payload: GameEventMap[K]): void {
    for (const listener of this.listeners[event]) {
      listener(payload);
    }
  }

  public setUnit(unit: DistanceUnit): void {
    if (unit !== 'km' && unit !== 'miles') {
      throw new Error("unit must be either 'km' or 'miles'.");
    }
    this.unit = unit;
  }

  public getUnit(): DistanceUnit {
    return this.unit;
  }

  public setLanguage(language: Language): void {
    if (!SUPPORTED_LANGUAGES.has(language)) {
      throw new Error("language must be 'en', 'ca', or 'he'.");
    }
    this.language = language;
  }

  public getLanguage(): Language {
    return this.language;
  }

  public getMode(): GameMode {
    return this.mode;
  }

  public getDifficulties(): DifficultyLevel[] {
    return [...this.difficulties];
  }

  public getCountryName(country: Country, language: Language = this.language): string {
    return getLocalizedCountryName(country, language);
  }

  public getStatus(): GameStatus {
    return this.status;
  }

  public getAttempts(): GuessResult[] {
    return [...this.attempts];
  }

  public getMaxGuessTries(): number | null {
    return this.maxGuessTries;
  }

  public getRemainingTries(): number | null {
    if (this.maxGuessTries === null) {
      return null;
    }
    return Math.max(0, this.maxGuessTries - this.attempts.length);
  }

  public getTargetCountry(): Country {
    return { ...this.targetCountry };
  }

  public getCountries(): Country[] {
    return this.countries.map((country) => ({ ...country }));
  }

  public findCountry(query: string): Country | undefined {
    const normalized = normalizeKey(query);
    return this.lookupMap.get(normalized);
  }

  public searchCountries(query: string): Country[] {
    const normalized = normalizeKey(query);
    if (!normalized) {
      return this.getCountries();
    }

    return this.countries.filter((country) => {
      if (normalizeKey(country.name).includes(normalized)) return true;
      if (normalizeKey(country.code).includes(normalized)) return true;
      if (country.aliases?.some((alias) => normalizeKey(alias).includes(normalized))) {
        return true;
      }
      if (
        country.translations &&
        Object.values(country.translations).some(
          (translatedName) => translatedName && normalizeKey(translatedName).includes(normalized),
        )
      ) {
        return true;
      }
      return false;
    });
  }
}
