import assert from 'node:assert/strict';
import {
  CountryGuesser,
  cataloniaMunicipalities,
  countries,
} from '../dist/index.js';

// 1. Datasets sanity
assert.equal(countries.length, 204, 'Expected 204 countries/nations');
assert.equal(cataloniaMunicipalities.length, 947, 'Expected 947 municipalities of Catalonia');

const missingCa = countries.filter((c) => !c.translations?.ca?.trim());
const missingHe = countries.filter((c) => !c.translations?.he?.trim());
assert.equal(missingCa.length, 0, 'All countries must include Catalan translation');
assert.equal(missingHe.length, 0, 'All countries must include Hebrew translation');

// 2. World mode + events + win + maxGuessTries locking
const worldEvents = [];
const worldGame = new CountryGuesser({
  targetCountry: 'Scotland',
  maxGuessTries: 3,
  unit: 'km',
  language: 'ca',
});
worldGame.on('guess', (e) => worldEvents.push(e.type));
worldGame.on('win', (e) => worldEvents.push(e.type));
worldGame.on('lose', (e) => worldEvents.push(e.type));

const g1 = worldGame.guess('Catalunya');
assert.equal(g1.isCorrect, false);
assert.equal(g1.language, 'ca');
assert.equal(g1.guessedDisplayName, 'Catalunya');
assert.equal(g1.remainingTries, 2);
assert.ok(g1.relativePosition.description.includes('de Catalunya'));

worldGame.setUnit('miles');
worldGame.setLanguage('he');
const g2 = worldGame.guess('גרינלנד');
assert.equal(g2.unit, 'miles');
assert.equal(g2.language, 'he');
assert.equal(g2.remainingTries, 1);

const gWin = worldGame.guess('סקוטלנד');
assert.equal(gWin.isCorrect, true);
assert.equal(gWin.proximityPercentage, 100);
assert.equal(worldGame.getStatus(), 'won');
assert.deepEqual(worldEvents, ['guess', 'guess', 'guess', 'win']);
assert.throws(() => worldGame.guess('Japan'), 'Cannot guess after win');

// 3. Lose event & retry lock
const loseEvents = [];
const loseGame = new CountryGuesser({ targetCountry: 'Japan', maxGuessTries: 1 });
loseGame.on('lose', (e) => loseEvents.push(e));
const gLose = loseGame.guess('Wales');
assert.equal(gLose.status, 'lost');
assert.equal(loseEvents.length, 1);
assert.equal(loseEvents[0].targetCountry.name, 'Japan');
assert.throws(() => loseGame.guess('Japan'), 'Cannot retry after loss');

// 4. Unlimited mode (maxGuessTries omitted) & random target
const freeGame = new CountryGuesser();
assert.equal(freeGame.getMaxGuessTries(), null);
assert.equal(freeGame.getRemainingTries(), null);

// 5. Catalonia municipalities mode + scaled proximity + alias lookup
const catGame = new CountryGuesser({
  mode: 'catalonia',
  targetCountry: 'Girona',
  language: 'ca',
  maxGuessTries: 5,
});
assert.equal(catGame.getMode(), 'catalonia');
const catGuess1 = catGame.guess('Barcelona');
assert.ok(catGuess1.distance > 75 && catGuess1.distance < 110);
assert.ok(catGuess1.proximityPercentage > 60 && catGuess1.proximityPercentage < 85);
assert.ok(catGuess1.relativePosition.description.includes('El municipi objectiu'));

const catGuess2 = catGame.guess('l’Hospitalet de Llobregat');
assert.equal(catGuess2.guessedCountry.name, "l'Hospitalet de Llobregat");

const catWin = catGame.guess('Girona');
assert.equal(catWin.isCorrect, true);
assert.equal(catWin.proximityPercentage, 100);

// 6. Validation errors
assert.throws(() => new CountryGuesser({ language: 'fr' }));
assert.throws(() => new CountryGuesser({ mode: 'mars' }));
assert.throws(() => new CountryGuesser({ maxGuessTries: 0 }));

console.log(
  `Smoke tests passed (${countries.length} countries/nations, ${cataloniaMunicipalities.length} Catalonia municipalities).`,
);
