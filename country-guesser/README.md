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
  - `mode?: 'world' | 'catalonia'` — Selects the world countries/nations dataset (204 entries) or the official municipalities of Catalonia dataset (947 entries).
  - `maxDistanceKm?: number` — Optional distance scale for proximity percentage (defaults to Earth's half-circumference in `'world'` mode and `312` km in `'catalonia'` mode).
  - `countries?: Country[]` — Optional custom dataset overriding the selected mode.
- `game.guess(countryNameOrCode)` — Evaluates a guess, emits `'guess'` (and `'win'` or `'lose'`), and returns `GuessResult`.
- `game.on(event, listener)` / `once(event, listener)` / `off(event, listener)` — Subscribe to `'guess'`, `'win'`, and `'lose'` events.
- `game.setUnit(unit)` / `getUnit()` — Switch between `'km'` and `'miles'`.
- `game.setLanguage(language)` / `getLanguage()` — Switch between `'en'`, `'ca'`, and `'he'`.
- `game.getMode()` — Returns `'world'` or `'catalonia'`.
- `game.getCountryName(country, language?)` — Return the localized display name for any entry.
- `countries` — Exported array from `countries.json` with `translations: { ca, he }`.
- `cataloniaMunicipalities` — Exported array of all 947 official municipalities of Catalonia from `catalonia-municipalities.json`.
