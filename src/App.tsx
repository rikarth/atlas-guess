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
  Code2,
  Compass,
  Globe,
  Radio,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CountryGuesser,
  cataloniaComarques,
  cataloniaMunicipalities,
  countries,
  getLocalizedCountryName,
  israelMunicipalities,
  type CardinalDirection,
  type DifficultyLevel,
  type DistanceUnit,
  type GameMode,
  type GameStatus,
  type GuessResult,
  type Language,
} from '../country-guesser/src/index.ts';
import { CataloniaCoordinateMap } from './components/CataloniaCoordinateMap.tsx';
import { CompassRose } from './components/CompassRose.tsx';
import { EventStreamPanel, type LoggedGameEvent } from './components/EventStreamPanel.tsx';
import { GameControlsPanel } from './components/GameControlsPanel.tsx';
import { IsraelCoordinateMap } from './components/IsraelCoordinateMap.tsx';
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
  const [gameMode, setGameMode] = useState<GameMode>('world');
  const [targetMode, setTargetMode] = useState<'random' | 'specific'>('random');
  const [selectedTargetName, setSelectedTargetName] = useState<string>('Scotland');
  const [selectedDifficulties, setSelectedDifficulties] = useState<DifficultyLevel[]>([]);
  const [unit, setUnit] = useState<DistanceUnit>('km');
  const [language, setLanguage] = useState<Language>('en');
  const [limitMode, setLimitMode] = useState<'unlimited' | 'limited'>('limited');
  const [maxTriesInput, setMaxTriesInput] = useState<number>(6);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [revealTarget, setRevealTarget] = useState<boolean>(false);

  const rawDataset = useMemo(() => {
    if (gameMode === 'catalonia') return cataloniaMunicipalities;
    if (gameMode === 'catalonia-comarques') return cataloniaComarques;
    if (gameMode === 'israel-municipalities') return israelMunicipalities;
    return countries;
  }, [gameMode]);

  const activeDataset = useMemo(() => {
    if (selectedDifficulties.length === 0 || selectedDifficulties.length === 5) {
      return rawDataset;
    }
    const allowed = new Set(selectedDifficulties);
    return rawDataset.filter(
      (entry) => entry.difficulty !== undefined && allowed.has(entry.difficulty),
    );
  }, [rawDataset, selectedDifficulties]);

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
  const [activeNav, setActiveNav] = useState<'play-arena' | 'event-stream' | 'nation-directory' | 'library-api'>('play-arena');

  const inputContainerRef = useRef<HTMLFormElement | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const startNewRound = useCallback(
    (overrides?: {
      nextGameMode?: GameMode;
      mode?: 'random' | 'specific';
      targetName?: string;
      nextDifficulties?: DifficultyLevel[];
      nextLimitMode?: 'unlimited' | 'limited';
      nextMaxTries?: number;
      nextUnit?: DistanceUnit;
      nextLanguage?: Language;
    }) => {
      const effectiveGameMode = overrides?.nextGameMode ?? gameMode;
      const effectiveMode = overrides?.mode ?? targetMode;
      const effectiveDifficulties = overrides?.nextDifficulties ?? selectedDifficulties;
      const effectiveLimitMode = overrides?.nextLimitMode ?? limitMode;
      const effectiveMaxTries = overrides?.nextMaxTries ?? maxTriesInput;
      const effectiveUnit = overrides?.nextUnit ?? unit;
      const effectiveLanguage = overrides?.nextLanguage ?? language;

      const basePool =
        effectiveGameMode === 'catalonia'
          ? cataloniaMunicipalities
          : effectiveGameMode === 'catalonia-comarques'
            ? cataloniaComarques
            : effectiveGameMode === 'israel-municipalities'
              ? israelMunicipalities
              : countries;
      const filteredPool =
        effectiveDifficulties.length === 0 || effectiveDifficulties.length === 5
          ? basePool
          : basePool.filter(
              (c) => c.difficulty !== undefined && effectiveDifficulties.includes(c.difficulty),
            );

      const requestedTarget = overrides?.targetName ?? selectedTargetName;
      const effectiveTarget = filteredPool.some((c) => c.name === requestedTarget)
        ? requestedTarget
        : filteredPool[0]?.name;

      const game = new CountryGuesser({
        mode: effectiveGameMode,
        difficulties: effectiveDifficulties,
        targetCountry: effectiveMode === 'specific' ? effectiveTarget : undefined,
        maxGuessTries: effectiveLimitMode === 'limited' ? effectiveMaxTries : undefined,
        unit: effectiveUnit,
        language: effectiveLanguage,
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
    [
      gameMode,
      language,
      limitMode,
      maxTriesInput,
      selectedDifficulties,
      selectedTargetName,
      targetMode,
      unit,
    ],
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

  // Track visible section for mobile bottom navigation highlight
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const ids: Array<'play-arena' | 'event-stream' | 'nation-directory' | 'library-api'> = [
      'play-arena',
      'event-stream',
      'nation-directory',
      'library-api',
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id as typeof activeNav);
            break;
          }
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0 },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const handleModeChange = (nextGameMode: GameMode) => {
    if (nextGameMode === gameMode) return;
    const defaultTarget =
      nextGameMode === 'catalonia'
        ? 'Barcelona'
        : nextGameMode === 'catalonia-comarques'
          ? 'Barcelonès'
          : nextGameMode === 'israel-municipalities'
            ? 'Jerusalem'
            : 'Scotland';
    setGameMode(nextGameMode);
    setSelectedTargetName(defaultTarget);
    startNewRound({
      nextGameMode,
      mode: targetMode,
      targetName: defaultTarget,
    });
  };

  const handleToggleDifficulty = (level: DifficultyLevel) => {
    setSelectedDifficulties((prev) => {
      const next = prev.includes(level)
        ? prev.filter((l) => l !== level)
        : [...prev, level].sort((a, b) => a - b);
      const nextPool =
        next.length === 0 || next.length === 5
          ? rawDataset
          : rawDataset.filter((c) => c.difficulty !== undefined && next.includes(c.difficulty));
      if (nextPool.length > 0 && !nextPool.some((c) => c.name === selectedTargetName)) {
        setSelectedTargetName(nextPool[0].name);
      }
      return next;
    });
  };

  const handleUnitChange = (nextUnit: DistanceUnit) => {
    setUnit(nextUnit);
    if (gameRef.current) {
      gameRef.current.setUnit(nextUnit);
    }
  };

  const handleLanguageChange = (nextLanguage: Language) => {
    setLanguage(nextLanguage);
    if (gameRef.current) {
      gameRef.current.setLanguage(nextLanguage);
    }
  };

  const guessedCodes = useMemo(
    () => new Set(attempts.map((a) => a.guessedCountry.code)),
    [attempts],
  );

  const suggestions = useMemo(() => {
    const game = gameRef.current;
    const list =
      game && game.getMode() === gameMode ? game.searchCountries(guessInput) : activeDataset;
    return list.slice(0, 12);
  }, [activeDataset, gameMode, guessInput]);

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
    const entry = rawDataset.find((c) => c.name === countryName);
    const shouldClearFilter =
      selectedDifficulties.length > 0 &&
      selectedDifficulties.length < 5 &&
      entry?.difficulty !== undefined &&
      !selectedDifficulties.includes(entry.difficulty);
    const nextDifficulties = shouldClearFilter ? [] : selectedDifficulties;
    if (shouldClearFilter) {
      setSelectedDifficulties([]);
    }
    setTargetMode('specific');
    setSelectedTargetName(countryName);
    startNewRound({ mode: 'specific', targetName: countryName, nextDifficulties });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const latestGuess = attempts.length > 0 ? attempts[attempts.length - 1] : null;
  const bestProximity =
    attempts.length > 0 ? Math.max(...attempts.map((a) => a.proximityPercentage)) : 0;

  const mobileNavItems: Array<{
    id: 'play-arena' | 'event-stream' | 'nation-directory' | 'library-api';
    label: string;
    Icon: typeof Compass;
  }> = [
    { id: 'play-arena', label: 'Play', Icon: Compass },
    { id: 'event-stream', label: 'Events', Icon: Radio },
    { id: 'nation-directory', label: 'Nations', Icon: Globe },
    { id: 'library-api', label: 'API', Icon: Code2 },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F8] text-slate-900">
      {/* Strict 3-Zone Top Bar (compact h-12 on mobile to stay under 15% sticky cap with bottom bar) */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 md:h-16 md:gap-8">
          <a
            href="#play-arena"
            className="font-display text-lg font-bold tracking-tight text-slate-900 md:text-xl whitespace-nowrap shrink-0"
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
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-slate-800 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 md:h-10 md:gap-2 md:px-4 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Round</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] space-y-4 px-4 pt-4 pb-24 sm:space-y-6 sm:px-6 sm:py-7 md:pb-10">
        {/* Hero Intro & Live Round Status */}
        <section id="play-arena" className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl [text-wrap:balance]">
              {gameMode === 'catalonia-comarques'
                ? 'Troba la comarca misteriosa de Catalunya'
                : gameMode === 'catalonia'
                  ? 'Troba el municipi misteriós de Catalunya'
                  : gameMode === 'israel-municipalities'
                    ? 'Pinpoint the mystery city or town in Israel'
                    : 'Pinpoint the mystery nation by distance and bearing'}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:mt-2">
              {gameMode === 'catalonia-comarques' ? (
                <>
                  Playing with all{' '}
                  <strong className="font-semibold text-slate-800">
                    {cataloniaComarques.length} official comarques
                  </strong>{' '}
                  of Catalonia (including Moianès and Lluçanès), scaled distance proximity, and an
                  illustrated Catalan atlas.
                </>
              ) : gameMode === 'catalonia' ? (
                <>
                  Playing with all{' '}
                  <strong className="font-semibold text-slate-800">
                    {cataloniaMunicipalities.length} official municipalities
                  </strong>{' '}
                  of Catalonia, scaled distance proximity, and an illustrated comarca atlas.
                </>
              ) : gameMode === 'israel-municipalities' ? (
                <>
                  Playing with{' '}
                  <strong className="font-semibold text-slate-800">
                    {israelMunicipalities.length} well-known cities &amp; towns
                  </strong>{' '}
                  across Israel with EN/CA/HE translations, scaled distance proximity, and an
                  illustrated map.
                </>
              ) : (
                <>
                  Interactive web client driving the standalone{' '}
                  <span className="font-mono font-medium text-slate-800">country-guesser</span>{' '}
                  library. Includes all sovereign states plus Scotland, Wales, Catalonia, and
                  Euskal Herria.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 md:flex-col md:items-end md:gap-2">
            <div
              role="group"
              aria-label="Game mode"
              className="grid w-full grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-white p-1 sm:inline-grid sm:w-auto sm:grid-cols-4 md:rounded-lg"
            >
              {(
                [
                  { id: 'world', label: 'World', activeClass: 'bg-slate-900 text-white' },
                  { id: 'catalonia', label: 'Municipis', activeClass: 'bg-blue-700 text-white' },
                  {
                    id: 'catalonia-comarques',
                    label: 'Comarques',
                    activeClass: 'bg-teal-700 text-white',
                  },
                  {
                    id: 'israel-municipalities',
                    label: 'Israel',
                    activeClass: 'bg-sky-700 text-white',
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleModeChange(opt.id)}
                  className={`min-h-[38px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors md:min-h-[32px] md:rounded-md whitespace-nowrap shrink-0 ${
                    gameMode === opt.id
                      ? opt.activeClass
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-600">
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
                Best: {bestProximity}%
              </span>
            </div>
          </div>
        </section>

        {/* Library Configuration Controls */}
        <GameControlsPanel
          countries={activeDataset}
          totalCount={rawDataset.length}
          mode={gameMode}
          targetMode={targetMode}
          selectedTargetCode={selectedTargetName}
          selectedDifficulties={selectedDifficulties}
          unit={unit}
          language={language}
          limitMode={limitMode}
          maxTriesInput={maxTriesInput}
          soundEnabled={soundEnabled}
          revealTarget={revealTarget}
          onModeChange={handleModeChange}
          onTargetModeChange={setTargetMode}
          onSelectedTargetChange={setSelectedTargetName}
          onToggleDifficulty={handleToggleDifficulty}
          onUnitChange={handleUnitChange}
          onLanguageChange={handleLanguageChange}
          onLimitModeChange={setLimitMode}
          onMaxTriesChange={setMaxTriesInput}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          onToggleRevealTarget={() => setRevealTarget((prev) => !prev)}
          onApplyAndRestart={() => startNewRound()}
        />

        {/* Primary Split: Interactive Game Board + Live Event Stream */}
        <div className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-12">
          {/* Left 7 Columns: Guess Input, Compass, Atlas Map, Guess History */}
          <div className="min-w-0 space-y-4 sm:space-y-5 lg:col-span-7">
            {/* Guess Input + Compass Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 md:rounded-xl">
              {status !== 'playing' && (
                <div
                  className={`mb-4 flex flex-col gap-3 rounded-xl border p-4 sm:mb-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 md:rounded-lg ${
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
                        {status === 'won' ? (
                          <>
                            You found{' '}
                            <span dir={language === 'he' ? 'rtl' : 'ltr'}>
                              {getLocalizedCountryName(targetCountry, language)}
                            </span>{' '}
                            in {attempts.length} {attempts.length === 1 ? 'guess' : 'guesses'}
                          </>
                        ) : (
                          <>
                            Out of tries — the target{' '}
                            {gameMode === 'catalonia-comarques'
                              ? 'comarca'
                              : gameMode === 'catalonia' || gameMode === 'israel-municipalities'
                                ? 'municipality'
                                : 'nation'}{' '}
                            was{' '}
                            <span dir={language === 'he' ? 'rtl' : 'ltr'}>
                              {getLocalizedCountryName(targetCountry, language)}
                            </span>
                          </>
                        )}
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
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-slate-800 active:scale-[0.98] sm:min-h-[40px] sm:w-auto sm:rounded-lg whitespace-nowrap shrink-0"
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
                  {gameMode === 'catalonia-comarques'
                    ? 'Guess a Comarca of Catalonia'
                    : gameMode === 'catalonia'
                      ? 'Guess a Municipality of Catalonia'
                      : gameMode === 'israel-municipalities'
                        ? 'Guess a City or Town of Israel'
                        : 'Guess a Country or Nation'}
                </label>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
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
                      dir={language === 'he' ? 'rtl' : 'ltr'}
                      placeholder={
                        status === 'playing'
                          ? gameMode === 'catalonia-comarques'
                            ? 'Escriu una comarca (ex. Osona, Segrià, Gironès)...'
                            : gameMode === 'catalonia'
                              ? 'Escriu un municipi (ex. Vic, Girona, Reus)...'
                              : gameMode === 'israel-municipalities'
                                ? language === 'he'
                                  ? 'הקלד עיר או יישוב (למשל חיפה, אילת, באר שבע)...'
                                  : language === 'ca'
                                    ? 'Escriu una ciutat o poble (ex. Haifa, Eilat, Nazareth)...'
                                    : 'Type city or town (e.g. Haifa, Eilat, Beer Sheva)...'
                                : language === 'ca'
                                  ? 'Escriu un país o nació (ex. Escòcia, Japó)...'
                                  : language === 'he'
                                    ? 'הקלד מדינה או אומה (למשל סקוטלנד, יפן)...'
                                    : 'Type country or nation (e.g. Scotland, Japan)...'
                          : 'Round complete — tap Play Again'
                      }
                      autoComplete="off"
                      enterKeyHint="send"
                      className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 sm:min-h-[44px] sm:rounded-lg sm:text-sm"
                    />

                    {dropdownOpen && status === 'playing' && suggestions.length > 0 && (
                      <ul
                        role="listbox"
                        aria-label={
                          gameMode === 'catalonia-comarques'
                            ? 'Matching comarques of Catalonia'
                            : gameMode === 'catalonia'
                              ? 'Matching municipalities of Catalonia'
                              : gameMode === 'israel-municipalities'
                                ? 'Matching cities and towns of Israel'
                                : 'Matching countries and nations'
                        }
                        className="absolute right-0 left-0 z-20 mt-1 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg sm:max-h-64 sm:rounded-lg"
                      >
                        {suggestions.map((item, idx) => {
                          const alreadyGuessed = guessedCodes.has(item.code);
                          const isHighlighted = idx === highlightedIndex;
                          const displayName = getLocalizedCountryName(item, language);
                          return (
                            <li key={item.code}>
                              <button
                                type="button"
                                role="option"
                                aria-selected={isHighlighted}
                                onMouseEnter={() => setHighlightedIndex(idx)}
                                onClick={() => submitGuess(item.name)}
                                className={`flex min-h-[44px] w-full items-center justify-between px-3.5 py-2 text-left text-sm transition-colors ${
                                  isHighlighted ? 'bg-blue-50 text-blue-900' : 'text-slate-800'
                                }`}
                              >
                                <span className="truncate font-medium">
                                  <span dir={language === 'he' ? 'rtl' : 'ltr'}>{displayName}</span>
                                  {gameMode === 'catalonia' || gameMode === 'catalonia-comarques' ? (
                                    <span className="ml-2 text-xs font-normal text-slate-400">
                                      {item.continent}
                                    </span>
                                  ) : gameMode === 'israel-municipalities' ? (
                                    <span className="ml-2 text-xs font-normal text-slate-400">
                                      {language !== 'en' && displayName !== item.name
                                        ? `${item.name} · ${item.continent}`
                                        : item.continent}
                                    </span>
                                  ) : (
                                    language !== 'en' && (
                                      <span className="ml-2 text-xs font-normal text-slate-400">
                                        {item.name}
                                      </span>
                                    )
                                  )}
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
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 sm:min-h-[44px] sm:w-auto sm:rounded-lg whitespace-nowrap shrink-0"
                  >
                    <Send className="h-4 w-4" />
                    <span>Submit Guess</span>
                  </button>
                </div>

                {/* Quick-test featured nations bar (scrollable rail on mobile) */}
                <div className="no-scrollbar mt-3 flex flex-nowrap items-center gap-2 overflow-x-auto pb-0.5 text-xs text-slate-500 sm:flex-wrap sm:overflow-visible">
                  <span className="shrink-0">Quick:</span>
                  {(() => {
                    const presets =
                      gameMode === 'catalonia-comarques'
                        ? ['Barcelonès', 'Gironès', 'Segrià', 'Tarragonès', 'Osona']
                        : gameMode === 'catalonia'
                          ? ['Barcelona', 'Girona', 'Lleida', 'Tarragona', 'Reus']
                          : gameMode === 'israel-municipalities'
                            ? ['Jerusalem', 'Tel Aviv-Yafo', 'Haifa', 'Beer Sheva', 'Eilat']
                            : ['Scotland', 'Wales', 'Catalonia', 'Euskal Herria'];
                    const livePool = gameRef.current ? gameRef.current.getCountries() : activeDataset;
                    const available = presets.filter((n) => livePool.some((c) => c.name === n));
                    const quickList =
                      available.length > 0 ? available : livePool.slice(0, 4).map((c) => c.name);
                    return quickList.map((itemName) => {
                      const entry = livePool.find((c) => c.name === itemName);
                      const label = entry ? getLocalizedCountryName(entry, language) : itemName;
                      return (
                        <button
                          key={itemName}
                          type="button"
                          disabled={status !== 'playing'}
                          onClick={() => submitGuess(itemName)}
                          dir={language === 'he' ? 'rtl' : 'ltr'}
                          className="min-h-[38px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-0 sm:rounded-md sm:px-2.5 sm:py-1 whitespace-nowrap shrink-0"
                        >
                          {label}
                        </button>
                      );
                    });
                  })()}
                </div>

                {errorMessage && (
                  <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                    {errorMessage}
                  </p>
                )}
              </form>

              <div className="mt-4 border-t border-slate-200 pt-4 sm:mt-5 sm:pt-5">
                <CompassRose latestGuess={latestGuess} />
              </div>
            </div>

            {/* Coordinate Atlas (switches between World, Catalonia, and Israel with matching manga style) */}
            {gameMode === 'catalonia' ? (
              <CataloniaCoordinateMap
                municipalities={cataloniaMunicipalities}
                variant="municipalities"
                attempts={attempts}
                targetCountry={targetCountry}
                status={status}
                revealTarget={revealTarget}
                language={language}
              />
            ) : gameMode === 'catalonia-comarques' ? (
              <CataloniaCoordinateMap
                municipalities={cataloniaComarques}
                variant="comarques"
                attempts={attempts}
                targetCountry={targetCountry}
                status={status}
                revealTarget={revealTarget}
                language={language}
              />
            ) : gameMode === 'israel-municipalities' ? (
              <IsraelCoordinateMap
                municipalities={israelMunicipalities}
                attempts={attempts}
                targetCountry={targetCountry}
                status={status}
                revealTarget={revealTarget}
                language={language}
              />
            ) : (
              <WorldCoordinateMap
                countries={countries}
                attempts={attempts}
                targetCountry={targetCountry}
                status={status}
                revealTarget={revealTarget}
                language={language}
              />
            )}

            {/* Guess History (mobile-first cards + desktop table) */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white md:rounded-xl">
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-5">
                <h2 className="text-sm font-semibold text-slate-900">Guess Telemetry</h2>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {remainingTries !== null
                    ? `${remainingTries} ${remainingTries === 1 ? 'try' : 'tries'} left`
                    : 'Unlimited tries'}
                </span>
              </div>

              {attempts.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-slate-500 sm:px-5">
                  Your guesses will appear here with distance ({unit}), compass direction, and
                  proximity percentage.
                </div>
              ) : (
                <>
                  {/* Mobile cards */}
                  <div className="divide-y divide-slate-100 md:hidden">
                    {[...attempts].reverse().map((attempt) => (
                      <div
                        key={`m-${attempt.guessNumber}`}
                        className={`px-4 py-3.5 ${attempt.isCorrect ? 'bg-emerald-50/70' : ''}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="font-mono text-xs tabular-nums text-slate-400">
                              #{attempt.guessNumber}
                            </span>
                            <span
                              dir={attempt.language === 'he' ? 'rtl' : 'ltr'}
                              className="truncate text-sm font-semibold text-slate-900"
                            >
                              {attempt.guessedDisplayName}
                            </span>
                          </div>
                          <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 whitespace-nowrap shrink-0">
                            {attempt.proximityPercentage}%
                          </span>
                        </div>

                        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-600">
                          <div className="flex items-center gap-1.5">
                            <DirectionArrow direction={attempt.relativePosition.direction} />
                            <span dir={attempt.language === 'he' ? 'rtl' : 'ltr'}>
                              {attempt.isCorrect
                                ? 'Exact Match'
                                : `${
                                    attempt.relativePosition.directionLabel ??
                                    attempt.relativePosition.directionName
                                  } (${attempt.relativePosition.bearingDegrees?.toFixed(0)}°)`}
                            </span>
                          </div>
                          <span className="font-mono tabular-nums text-slate-700">
                            {attempt.distance.toLocaleString()} {attempt.unit}
                          </span>
                        </div>

                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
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
                      </div>
                    ))}
                  </div>

                  {/* Desktop table */}
                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
                        <tr className="border-b border-slate-200">
                          <th className="px-5 py-2.5">#</th>
                          <th className="px-4 py-2.5">
                            {gameMode === 'catalonia-comarques'
                              ? 'Comarca'
                              : gameMode === 'catalonia' || gameMode === 'israel-municipalities'
                                ? 'Municipality'
                                : 'Nation'}
                          </th>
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
                            <td
                              dir={attempt.language === 'he' ? 'rtl' : 'ltr'}
                              className="px-4 py-3 font-medium text-slate-900"
                            >
                              {attempt.guessedDisplayName}
                            </td>
                            <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-700">
                              {attempt.distance.toLocaleString()} {attempt.unit}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2 text-xs text-slate-700">
                                <DirectionArrow direction={attempt.relativePosition.direction} />
                                <span dir={attempt.language === 'he' ? 'rtl' : 'ltr'}>
                                  {attempt.isCorrect
                                    ? 'Exact Match'
                                    : `${
                                        attempt.relativePosition.directionLabel ??
                                        attempt.relativePosition.directionName
                                      } (${attempt.relativePosition.bearingDegrees?.toFixed(0)}°)`}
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
                </>
              )}
            </div>
          </div>

          {/* Right 5 Columns: Live Event Inspector */}
          <div className="min-w-0 lg:col-span-5">
            <EventStreamPanel events={eventLog} onClear={() => setEventLog([])} />
          </div>
        </div>

        {/* Nation / Municipality Directory Explorer */}
        <NationDirectory
          countries={rawDataset}
          language={language}
          mode={gameMode}
          onPlayTarget={handleQuickPlayTarget}
        />

        {/* NPM Package Usage Docs */}
        <LibraryApiDocs />
      </main>

      {/* Fixed Mobile Bottom Navigation Bar (thumb-zone) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <div className="grid h-14 grid-cols-4 items-center">
          {mobileNavItems.map(({ id, label, Icon }) => {
            const isActive = activeNav === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setActiveNav(id)}
                className={`flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-medium tracking-tight transition-colors ${
                  isActive ? 'text-blue-700' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.25 : 1.75} />
                <span>{label}</span>
              </a>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
