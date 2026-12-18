import {
  ArrowDown,
  ArrowDownLeft,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpLeft,
  ArrowUpRight,
  CheckCircle2,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CountryGuesser,
  countries,
  type CardinalDirection,
  type DistanceUnit,
  type GameStatus,
  type GuessResult,
} from '../country-guesser/src/index.ts';
import { CompassRose } from './components/CompassRose.tsx';
import { EventStreamPanel, type LoggedGameEvent } from './components/EventStreamPanel.tsx';
import { GameControlsPanel } from './components/GameControlsPanel.tsx';
import { LibraryApiDocs } from './components/LibraryApiDocs.tsx';
import { NationDirectory } from './components/NationDirectory.tsx';
import { WorldCoordinateMap } from './components/WorldCoordinateMap.tsx';
import { playGuessFeedbackSound, playLoseSound, playWinSound } from './utils/sound.ts';

function DirectionArrow({ direction }: { direction: CardinalDirection | null }) {
  switch (direction) {
    case 'N':
      return <ArrowUp className="h-4 w-4 text-blue-700" />;
    case 'NE':
      return <ArrowUpRight className="h-4 w-4 text-blue-700" />;
    case 'E':
      return <ArrowRight className="h-4 w-4 text-blue-700" />;
    case 'SE':
      return <ArrowDownRight className="h-4 w-4 text-blue-700" />;
    case 'S':
      return <ArrowDown className="h-4 w-4 text-blue-700" />;
    case 'SW':
      return <ArrowDownLeft className="h-4 w-4 text-blue-700" />;
    case 'W':
      return <ArrowLeft className="h-4 w-4 text-blue-700" />;
    case 'NW':
      return <ArrowUpLeft className="h-4 w-4 text-blue-700" />;
    default:
      return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
  }
}

export default function App() {
  const [targetMode, setTargetMode] = useState<'random' | 'specific'>('random');
  const [selectedTargetName, setSelectedTargetName] = useState<string>('Scotland');
  const [unit, setUnit] = useState<DistanceUnit>('km');
  const [limitMode, setLimitMode] = useState<'unlimited' | 'limited'>('limited');
  const [maxTriesInput, setMaxTriesInput] = useState<number>(6);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [revealTarget, setRevealTarget] = useState<boolean>(false);

  const gameRef = useRef<CountryGuesser | null>(null);
  const [attempts, setAttempts] = useState<GuessResult[]>([]);
  const [status, setStatus] = useState<GameStatus>('playing');
  const [targetCountry, setTargetCountry] = useState(() => countries[0]);
  const [maxGuessTries, setMaxGuessTries] = useState<number | null>(6);
  const [remainingTries, setRemainingTries] = useState<number | null>(6);
  const [eventLog, setEventLog] = useState<LoggedGameEvent[]>([]);

  const [guessInput, setGuessInput] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const inputContainerRef = useRef<HTMLFormElement | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const startNewRound = useCallback(
    (overrides?: {
      mode?: 'random' | 'specific';
      targetName?: string;
      nextLimitMode?: 'unlimited' | 'limited';
      nextMaxTries?: number;
      nextUnit?: DistanceUnit;
    }) => {
      const effectiveMode = overrides?.mode ?? targetMode;
      const effectiveTarget = overrides?.targetName ?? selectedTargetName;
      const effectiveLimitMode = overrides?.nextLimitMode ?? limitMode;
      const effectiveMaxTries = overrides?.nextMaxTries ?? maxTriesInput;
      const effectiveUnit = overrides?.nextUnit ?? unit;

      const game = new CountryGuesser({
        targetCountry: effectiveMode === 'specific' ? effectiveTarget : undefined,
        maxGuessTries: effectiveLimitMode === 'limited' ? effectiveMaxTries : undefined,
        unit: effectiveUnit,
      });

      game.on('guess', (payload) => {
        setAttempts(payload.attempts);
        setStatus(payload.status);
        setRemainingTries(payload.result.remainingTries);

        if (payload.status === 'playing') {
          playGuessFeedbackSound(
            payload.result.proximityPercentage,
            soundEnabledRef.current,
          );
        }

        setEventLog((prev) => [
          {
            id: `guess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            eventName: 'guess',
            emittedAt: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }),
            payload,
          },
          ...prev,
        ]);
      });

      game.on('win', (payload) => {
        playWinSound(soundEnabledRef.current);
        setEventLog((prev) => [
          {
            id: `win-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            eventName: 'win',
            emittedAt: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }),
            payload,
          },
          ...prev,
        ]);
      });

      game.on('lose', (payload) => {
        playLoseSound(soundEnabledRef.current);
        setEventLog((prev) => [
          {
            id: `lose-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            eventName: 'lose',
            emittedAt: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }),
            payload,
          },
          ...prev,
        ]);
      });

      gameRef.current = game;
      setAttempts([]);
      setStatus(game.getStatus());
      setTargetCountry(game.getTargetCountry());
      setMaxGuessTries(game.getMaxGuessTries());
      setRemainingTries(game.getRemainingTries());
      setGuessInput('');
      setErrorMessage(null);
      setDropdownOpen(false);
    },
    [limitMode, maxTriesInput, selectedTargetName, targetMode, unit],
  );

  // Initialize first round on mount
  useEffect(() => {
    startNewRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        inputContainerRef.current &&
        !inputContainerRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleUnitChange = (nextUnit: DistanceUnit) => {
    setUnit(nextUnit);
    if (gameRef.current) {
      gameRef.current.setUnit(nextUnit);
    }
  };

  const guessedCodes = useMemo(
    () => new Set(attempts.map((a) => a.guessedCountry.code)),
    [attempts],
  );

  const suggestions = useMemo(() => {
    const game = gameRef.current;
    const list = game ? game.searchCountries(guessInput) : countries;
    return list.slice(0, 12);
  }, [guessInput]);

  const submitGuess = (countryNameOrCode: string) => {
    const game = gameRef.current;
    if (!game) return;

    try {
      setErrorMessage(null);
      game.guess(countryNameOrCode);
      setGuessInput('');
      setDropdownOpen(false);
      setHighlightedIndex(0);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Invalid guess.');
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== 'playing') return;

    if (dropdownOpen && suggestions.length > 0 && guessInput.trim().length > 0) {
      const exact = gameRef.current?.findCountry(guessInput);
      if (exact) {
        submitGuess(exact.name);
        return;
      }
      const picked = suggestions[highlightedIndex] ?? suggestions[0];
      submitGuess(picked.name);
      return;
    }

    submitGuess(guessInput);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dropdownOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setDropdownOpen(true);
      return;
    }

    if (!dropdownOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Escape') {
      setDropdownOpen(false);
    }
  };

  const handleQuickPlayTarget = (countryName: string) => {
    setTargetMode('specific');
    setSelectedTargetName(countryName);
    startNewRound({ mode: 'specific', targetName: countryName });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const latestGuess = attempts.length > 0 ? attempts[attempts.length - 1] : null;
  const bestProximity =
    attempts.length > 0 ? Math.max(...attempts.map((a) => a.proximityPercentage)) : 0;

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-slate-900">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-6">
          <a
            href="#play-arena"
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            AtlasGuess
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
          >
            <a
              href="#play-arena"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Play Game
            </a>
            <a
              href="#event-stream"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Event Stream
            </a>
            <a
              href="#nation-directory"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Nation Directory
            </a>
            <a
              href="#library-api"
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              Library API
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => startNewRound()}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Round</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] space-y-6 px-6 py-7">
        {/* Hero Intro & Live Round Status */}
        <section id="play-arena" className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
              Pinpoint the mystery nation by distance and bearing
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Interactive web client driving the standalone{' '}
              <span className="font-mono font-medium text-slate-800">country-guesser</span> library.
              Includes all sovereign states plus Scotland, Wales, Catalonia, and Euskal Herria.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span>
              Status:{' '}
              <strong
                className={
                  status === 'won'
                    ? 'font-semibold text-emerald-700'
                    : status === 'lost'
                      ? 'font-semibold text-red-700'
                      : 'font-semibold text-blue-700'
                }
              >
                {status === 'won' ? 'Won' : status === 'lost' ? 'Lost (Locked)' : 'Active Round'}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Attempts: {attempts.length}
              {maxGuessTries !== null ? ` / ${maxGuessTries}` : ' (Unlimited)'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Best Proximity: {bestProximity}%
            </span>
          </div>
        </section>

        {/* Library Configuration Controls */}
        <GameControlsPanel
          countries={countries}
          targetMode={targetMode}
          selectedTargetCode={selectedTargetName}
          unit={unit}
          limitMode={limitMode}
          maxTriesInput={maxTriesInput}
          soundEnabled={soundEnabled}
          revealTarget={revealTarget}
          onTargetModeChange={setTargetMode}
          onSelectedTargetChange={setSelectedTargetName}
          onUnitChange={handleUnitChange}
          onLimitModeChange={setLimitMode}
          onMaxTriesChange={setMaxTriesInput}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          onToggleRevealTarget={() => setRevealTarget((prev) => !prev)}
          onApplyAndRestart={() => startNewRound()}
        />

        {/* Primary Split: Interactive Game Board + Live Event Stream */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left 7 Columns: Guess Input, Compass, Atlas Map, Guess History */}
          <div className="space-y-5 lg:col-span-7">
            {/* Guess Input + Compass Card */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              {status !== 'playing' && (
                <div
                  className={`mb-5 flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4 ${
                    status === 'won'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                      : 'border-red-200 bg-red-50 text-red-950'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {status === 'won' ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                    )}
                    <div>
                      <p className="text-sm font-semibold">
                        {status === 'won'
                          ? `You found ${targetCountry.name} in ${attempts.length} ${
                              attempts.length === 1 ? 'guess' : 'guesses'
                            }`
                          : `Out of tries — the target nation was ${targetCountry.name}`}
                      </p>
                      <p className="mt-0.5 text-xs opacity-85">
                        {status === 'won'
                          ? 'The library emitted a win event and finalized this round.'
                          : `Maximum tries (${maxGuessTries}) reached. Further guesses are blocked by the library until a new round starts.`}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startNewRound()}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Play Again</span>
                  </button>
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="relative" ref={inputContainerRef}>
                <label
                  htmlFor="country-guess-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Guess a Country or Nation
                </label>
                <div className="mt-2 flex gap-2">
                  <div className="relative flex-1">
                    <input
                      id="country-guess-input"
                      type="text"
                      value={guessInput}
                      disabled={status !== 'playing'}
                      onFocus={() => setDropdownOpen(true)}
                      onChange={(e) => {
                        setGuessInput(e.target.value);
                        setDropdownOpen(true);
                        setHighlightedIndex(0);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      onKeyDown={handleInputKeyDown}
                      placeholder={
                        status === 'playing'
                          ? 'Type country or nation (e.g. Scotland, Wales, Catalonia, Euskal Herria, Japan)...'
                          : 'Round complete — click Play Again to start a new round'
                      }
                      autoComplete="off"
                      className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                    />

                    {dropdownOpen && status === 'playing' && suggestions.length > 0 && (
                      <ul
                        role="listbox"
                        aria-label="Matching countries and nations"
                        className="absolute right-0 left-0 z-20 mt-1 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
                      >
                        {suggestions.map((item, idx) => {
                          const alreadyGuessed = guessedCodes.has(item.code);
                          const isHighlighted = idx === highlightedIndex;
                          return (
                            <li key={item.code}>
                              <button
                                type="button"
                                role="option"
                                aria-selected={isHighlighted}
                                onMouseEnter={() => setHighlightedIndex(idx)}
                                onClick={() => submitGuess(item.name)}
                                className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-sm transition-colors ${
                                  isHighlighted ? 'bg-blue-50 text-blue-900' : 'text-slate-800'
                                }`}
                              >
                                <span className="truncate font-medium">
                                  {item.name}
                                  {item.featured && (
                                    <span className="ml-2 text-xs font-normal text-blue-700">
                                      · Featured
                                    </span>
                                  )}
                                  {alreadyGuessed && (
                                    <span className="ml-2 text-xs font-normal text-slate-400">
                                      · Guessed
                                    </span>
                                  )}
                                </span>
                                <span className="ml-3 font-mono text-xs text-slate-400">
                                  {item.code}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={status !== 'playing' || guessInput.trim().length === 0}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 whitespace-nowrap shrink-0"
                  >
                    <Send className="h-4 w-4" />
                    <span>Guess</span>
                  </button>
                </div>

                {/* Quick-test featured nations bar */}
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>Quick guess:</span>
                  {['Scotland', 'Wales', 'Catalonia', 'Euskal Herria'].map((nation) => (
                    <button
                      key={nation}
                      type="button"
                      disabled={status !== 'playing'}
                      onClick={() => submitGuess(nation)}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
                    >
                      {nation}
                    </button>
                  ))}
                </div>

                {errorMessage && (
                  <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                    {errorMessage}
                  </p>
                )}
              </form>

              <div className="mt-5 border-t border-slate-200 pt-5">
                <CompassRose latestGuess={latestGuess} />
              </div>
            </div>

            {/* Coordinate Atlas */}
            <WorldCoordinateMap
              countries={countries}
              attempts={attempts}
              targetCountry={targetCountry}
              status={status}
              revealTarget={revealTarget}
              onSelectCountry={(name) => submitGuess(name)}
            />

            {/* Guess History Table */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
                <h2 className="text-sm font-semibold text-slate-900">Guess Telemetry</h2>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {remainingTries !== null
                    ? `${remainingTries} ${remainingTries === 1 ? 'try' : 'tries'} left`
                    : 'Unlimited tries'}
                </span>
              </div>

              {attempts.length === 0 ? (
                <div className="px-5 py-10 text-center text-xs text-slate-500">
                  Your guesses will appear here with distance ({unit}), compass direction, and
                  proximity percentage.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
                      <tr className="border-b border-slate-200">
                        <th className="px-5 py-2.5">#</th>
                        <th className="px-4 py-2.5">Nation</th>
                        <th className="px-4 py-2.5 text-right">Distance</th>
                        <th className="px-4 py-2.5">Direction to Target</th>
                        <th className="px-5 py-2.5 text-right">Proximity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[...attempts].reverse().map((attempt) => (
                        <tr
                          key={attempt.guessNumber}
                          className={attempt.isCorrect ? 'bg-emerald-50/70' : 'hover:bg-slate-50'}
                        >
                          <td className="px-5 py-3 font-mono text-xs tabular-nums text-slate-500">
                            {attempt.guessNumber}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {attempt.guessedCountry.name}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-700">
                            {attempt.distance.toLocaleString()} {attempt.unit}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2 text-xs text-slate-700">
                              <DirectionArrow direction={attempt.relativePosition.direction} />
                              <span>
                                {attempt.isCorrect
                                  ? 'Exact Match'
                                  : `${attempt.relativePosition.directionName} (${attempt.relativePosition.bearingDegrees?.toFixed(0)}°)`}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-3 text-right">
                            <div className="inline-flex items-center gap-2.5">
                              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-200">
                                <div
                                  className={`h-full rounded-full ${
                                    attempt.isCorrect
                                      ? 'bg-emerald-600'
                                      : attempt.proximityPercentage >= 85
                                        ? 'bg-amber-500'
                                        : 'bg-blue-600'
                                  }`}
                                  style={{ width: `${attempt.proximityPercentage}%` }}
                                />
                              </div>
                              <span className="w-11 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                                {attempt.proximityPercentage}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Columns: Live Event Inspector */}
          <div className="lg:col-span-5">
            <EventStreamPanel events={eventLog} onClear={() => setEventLog([])} />
          </div>
        </div>

        {/* Nation Directory Explorer */}
        <NationDirectory countries={countries} onPlayTarget={handleQuickPlayTarget} />

        {/* NPM Package Usage Docs */}
        <LibraryApiDocs />
      </main>
    </div>
  );
}
