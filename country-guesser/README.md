# country-guesser

A zero-dependency TypeScript/JavaScript library for building country and nation guessing games. Features all sovereign states alongside **Scotland**, **Wales**, **Catalonia**, and **Euskal Herria**, with geodesic distance (`km` or `miles`), compass relative position, proximity percentage, optional try limits, and real-time output events.

## Installation

```bash
npm install country-guesser
```

## Quick Start

```ts
import { CountryGuesser } from 'country-guesser';

// Optional targetCountry (random if omitted) & optional maxGuessTries (unlimited if omitted)
const game = new CountryGuesser({
  targetCountry: 'Scotland',
  maxGuessTries: 6,
  unit: 'km', // 'km' | 'miles'
});

game.on('guess', (event) => {
  console.log(event.result.distance, event.result.unit);
  console.log(event.result.relativePosition.description);
  console.log(event.result.proximityPercentage + '%');
});

game.on('win', (event) => {
  console.log(`Won in ${event.totalTries} tries! Target: ${event.targetCountry.name}`);
});

game.on('lose', (event) => {
  console.log(`Out of tries! Target was ${event.targetCountry.name}`);
});

game.guess('Catalonia');
game.guess('Scotland');
```

## API

- `new CountryGuesser(options?)`
  - `targetCountry?: string` — Country/nation name, alias, or code. Random if omitted.
  - `maxGuessTries?: number` — Max guesses allowed. Unlimited if omitted.
  - `unit?: 'km' | 'miles'` — Distance unit (defaults to `'km'`).
  - `countries?: Country[]` — Optional custom country dataset.
- `game.guess(countryNameOrCode)` — Evaluates a guess, emits `'guess'` (and `'win'` or `'lose'`), and returns `GuessResult`.
- `game.on(event, listener)` / `once(event, listener)` / `off(event, listener)` — Subscribe to `'guess'`, `'win'`, and `'lose'` events.
- `game.setUnit(unit)` — Switch between `'km'` and `'miles'`.
- `countries` — Exported array from `countries.json` including Scotland, Wales, Catalonia, and Euskal Herria.
