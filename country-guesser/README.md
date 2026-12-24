# country-guesser

A zero-dependency TypeScript/JavaScript library for building country and nation guessing games. Features 204 countries and nations (including **Scotland**, **Wales**, **Catalonia**, **Euskal Herria**, **Greenland**, **Hong Kong**, and **Saint Helena, Ascension and Tristan da Cunha**) with **English**, **Catalan (`ca`)**, and **Hebrew (`he`)** translations, geodesic distance (`km` or `miles`), compass relative position, proximity percentage, optional try limits, and real-time output events.

## Installation

```bash
npm install country-guesser
```

## Quick Start

```ts
import { CountryGuesser } from 'country-guesser';

// Optional targetCountry (random if omitted), maxGuessTries (unlimited if omitted), language ('en' | 'ca' | 'he')
const game = new CountryGuesser({
  targetCountry: 'Scotland',
  maxGuessTries: 6,
  unit: 'km',      // 'km' | 'miles'
  language: 'ca',  // 'en' | 'ca' | 'he'
});

game.on('guess', (event) => {
  console.log(event.result.guessedDisplayName);
  console.log(event.result.distance, event.result.unit);
  console.log(event.result.relativePosition.description);
  console.log(event.result.proximityPercentage + '%');
});

game.on('win', (event) => {
  console.log(`Won in ${event.totalTries} tries! Target: ${game.getCountryName(event.targetCountry)}`);
});

game.on('lose', (event) => {
  console.log(`Out of tries! Target was ${game.getCountryName(event.targetCountry)}`);
});

game.guess('Catalunya'); // accepts English, Catalan, or Hebrew names/aliases
game.guess('סקוטלנד');
```

## API

- `new CountryGuesser(options?)`
  - `targetCountry?: string` — Country/nation name, alias, translation, or code. Random if omitted.
  - `maxGuessTries?: number` — Max guesses allowed. Unlimited if omitted.
  - `unit?: 'km' | 'miles'` — Distance unit (defaults to `'km'`).
  - `language?: 'en' | 'ca' | 'he'` — Output language for display names and compass descriptions (defaults to `'en'`).
  - `mode?: 'world' | 'catalonia' | 'catalonia-comarques' | 'israel-municipalities'` — Selects the world countries/nations dataset (204), Catalonia municipalities (947), Catalonia comarques (43), or well-known Israeli cities & towns (84).
  - `difficulties?: (1 | 2 | 3 | 4 | 5)[]` — Optional difficulty filter. If omitted, empty (`[]`), or containing all 5 levels, all entries are used; otherwise only entries matching the specified levels are included.
  - `maxDistanceKm?: number` — Optional distance scale for proximity percentage (defaults to Earth's half-circumference in `'world'`, `312` km in `'catalonia'`, `275` km in `'catalonia-comarques'`, and `420` km in `'israel-municipalities'`).
  - `countries?: Country[]` — Optional custom dataset overriding the selected mode.
- `game.guess(countryNameOrCode)` — Evaluates a guess, emits `'guess'` (and `'win'` or `'lose'`), and returns `GuessResult`.
- `game.on(event, listener)` / `once(event, listener)` / `off(event, listener)` — Subscribe to `'guess'`, `'win'`, and `'lose'` events.
- `game.setUnit(unit)` / `getUnit()` — Switch between `'km'` and `'miles'`.
- `game.setLanguage(language)` / `getLanguage()` — Switch between `'en'`, `'ca'`, and `'he'`.
- `game.getMode()` — Returns `'world'`, `'catalonia'`, `'catalonia-comarques'`, or `'israel-municipalities'`.
- `game.getDifficulties()` — Returns the active filtered difficulty levels (`[]` when all entries are used).
- `game.getCountryName(country, language?)` — Return the localized display name for any entry.
- `countries` — Exported array from `countries.json` with `translations: { ca, he }` and `difficulty: 1..5`.
- `cataloniaMunicipalities` — Exported array of all 947 official municipalities of Catalonia from `catalonia-municipalities.json` with `difficulty: 1..5`.
- `cataloniaComarques` — Exported array of all 43 official comarques of Catalonia from `catalonia-comarques.json` with `difficulty: 1..5`.
- `israelMunicipalities` — Exported array of 84 well-known Israeli cities and towns from `israel-municipalities.json` with `translations: { ca, he }` and `difficulty: 1..5`.

Every entry across all four datasets includes a `difficulty` ranking from `1` (easiest / most popular and populous, e.g. `Barcelona`, `Barcelonès`, `Jerusalem`, `United States`) to `5` (hardest / least known). Underlying population and popularity metrics are intentionally excluded from the bundled JSON files.

## Catalonia & Israel Modes

```ts
import { CountryGuesser } from 'country-guesser';

// Catalonia municipalities (947)
const towns = new CountryGuesser({ mode: 'catalonia', language: 'ca' });

// Catalonia comarques (43)
const comarques = new CountryGuesser({ mode: 'catalonia-comarques', language: 'ca' });

// Israel municipalities (84 well-known cities & towns)
const israel = new CountryGuesser({ mode: 'israel-municipalities', language: 'he' });
```

## Direct Dataset Imports

```ts
import countries from 'country-guesser/countries.json' with { type: 'json' };
import municipalities from 'country-guesser/catalonia-municipalities.json' with { type: 'json' };
import comarques from 'country-guesser/catalonia-comarques.json' with { type: 'json' };
import israelCities from 'country-guesser/israel-municipalities.json' with { type: 'json' };
```

## Publishing to npm

The `country-guesser` folder is completely standalone and ready to publish:

```bash
cd country-guesser

# 1. Install build tooling (TypeScript only; zero runtime dependencies)
npm install

# 2. Verify build, smoke tests, and tarball contents
npm run build
npm test
npm run pack:check

# 3. Authenticate with npm (once)
npm login

# 4. Publish publicly (prepublishOnly automatically rebuilds and tests)
npm publish --access public
```

If you prefer to publish under your own npm scope, update `"name"` in `package.json` to `"@your-username/country-guesser"` (and optionally add `"author"` and `"repository"` fields).

## License

MIT

