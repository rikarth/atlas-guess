import assert from 'node:assert/strict';
import {
  CountryGuesser,
  cataloniaComarques,
  cataloniaMunicipalities,
  countries,
  israelMunicipalities,
} from '../dist/index.js';

// 1. Datasets sanity
assert.equal(countries.length, 204, 'Expected 204 countries/nations');
assert.equal(cataloniaMunicipalities.length, 947, 'Expected 947 municipalities of Catalonia');
assert.equal(cataloniaComarques.length, 43, 'Expected 43 comarques of Catalonia');
assert.equal(israelMunicipalities.length, 84, 'Expected 84 municipalities of Israel');

const missingCa = countries.filter((c) => !c.translations?.ca?.trim());
const missingHe = countries.filter((c) => !c.translations?.he?.trim());
assert.equal(missingCa.length, 0, 'All countries must include Catalan translation');
assert.equal(missingHe.length, 0, 'All countries must include Hebrew translation');

const missingIlCa = israelMunicipalities.filter((c) => !c.translations?.ca?.trim());
const missingIlHe = israelMunicipalities.filter((c) => !c.translations?.he?.trim());
assert.equal(missingIlCa.length, 0, 'All Israel municipalities must include Catalan translation');
assert.equal(missingIlHe.length, 0, 'All Israel municipalities must include Hebrew translation');

const validDifficulties = new Set([1, 2, 3, 4, 5]);
for (const [label, list] of [
  ['countries', countries],
  ['cataloniaMunicipalities', cataloniaMunicipalities],
  ['cataloniaComarques', cataloniaComarques],
  ['israelMunicipalities', israelMunicipalities],
]) {
  const invalidDiff = list.filter((c) => !validDifficulties.has(c.difficulty));
  assert.equal(invalidDiff.length, 0, `All ${label} entries must have difficulty 1..5`);
  const leaked = list.filter((c) => 'population' in c || 'popularity' in c || 'score' in c);
  assert.equal(leaked.length, 0, `${label} must not store raw population/popularity/score fields`);
}
assert.equal(cataloniaMunicipalities.find((c) => c.name === 'Barcelona')?.difficulty, 1);
assert.equal(cataloniaComarques.find((c) => c.name === 'Barcelonès')?.difficulty, 1);
assert.equal(israelMunicipalities.find((c) => c.name === 'Jerusalem')?.difficulty, 1);
assert.equal(countries.find((c) => c.name === 'United States')?.difficulty, 1);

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

// 6. Catalonia comarques mode
const comGame = new CountryGuesser({
  mode: 'catalonia-comarques',
  targetCountry: 'Gironès',
  language: 'ca',
  maxGuessTries: 5,
});
assert.equal(comGame.getMode(), 'catalonia-comarques');
const comGuess1 = comGame.guess('el Barcelonès');
assert.equal(comGuess1.guessedCountry.name, 'Barcelonès');
assert.ok(comGuess1.relativePosition.description.includes('La comarca objectiu'));
assert.ok(comGuess1.proximityPercentage > 55 && comGuess1.proximityPercentage < 85);
const comWin = comGame.guess('Val d\'Aran');
assert.equal(comWin.guessedCountry.name, 'Aran');
assert.equal(comGame.guess('Gironès').isCorrect, true);

// 7. Israel municipalities mode
const ilGame = new CountryGuesser({
  mode: 'israel-municipalities',
  targetCountry: 'חיפה',
  language: 'he',
  maxGuessTries: 5,
});
assert.equal(ilGame.getMode(), 'israel-municipalities');
assert.equal(ilGame.getTargetCountry().name, 'Haifa');
const ilGuess1 = ilGame.guess('Tel Aviv');
assert.equal(ilGuess1.guessedDisplayName, 'תל אביב-יפו');
assert.ok(ilGuess1.distance > 75 && ilGuess1.distance < 100);
assert.ok(ilGuess1.proximityPercentage > 70 && ilGuess1.proximityPercentage < 88);
assert.ok(ilGuess1.relativePosition.description.includes('היישוב המבוקש'));
const ilGuess2 = ilGame.guess('אילת');
assert.ok(ilGuess2.distance > 300);
assert.ok(ilGuess2.proximityPercentage < 30);
assert.equal(ilGame.guess('Haifa').isCorrect, true);

// 8. Difficulties filter (0 or all 5 = all entries; subset = only matching entries)
const allByEmpty = new CountryGuesser({ mode: 'catalonia-comarques', difficulties: [] });
assert.equal(allByEmpty.getCountries().length, 43);
assert.deepEqual(allByEmpty.getDifficulties(), []);

const allByFive = new CountryGuesser({
  mode: 'catalonia-comarques',
  difficulties: [1, 2, 3, 4, 5],
});
assert.equal(allByFive.getCountries().length, 43);
assert.deepEqual(allByFive.getDifficulties(), []);

const easyOnly = new CountryGuesser({
  mode: 'catalonia-comarques',
  difficulties: [1],
});
assert.deepEqual(easyOnly.getDifficulties(), [1]);
assert.ok(easyOnly.getCountries().length > 0 && easyOnly.getCountries().length < 43);
assert.ok(easyOnly.getCountries().every((c) => c.difficulty === 1));
assert.ok(easyOnly.getCountries().some((c) => c.name === 'Barcelonès'));

const multiDiff = new CountryGuesser({
  mode: 'israel-municipalities',
  difficulties: [5, 1, 1],
});
assert.deepEqual(multiDiff.getDifficulties(), [1, 5]);
assert.ok(multiDiff.getCountries().every((c) => c.difficulty === 1 || c.difficulty === 5));
assert.throws(() => new CountryGuesser({ difficulties: [6] }));
assert.throws(() => new CountryGuesser({ difficulties: [0] }));

// 9. Validation errors
assert.throws(() => new CountryGuesser({ language: 'fr' }));
assert.throws(() => new CountryGuesser({ mode: 'mars' }));
assert.throws(() => new CountryGuesser({ maxGuessTries: 0 }));

console.log(
  `Smoke tests passed (${countries.length} countries/nations, ${cataloniaMunicipalities.length} Cat. municipalities, ${cataloniaComarques.length} Cat. comarques, ${israelMunicipalities.length} Israel municipalities).`,
);
