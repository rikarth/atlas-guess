import { ChevronDown, ChevronUp, Eye, EyeOff, RotateCcw, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import {
  getLocalizedCountryName,
  type Country,
  type DifficultyLevel,
  type DistanceUnit,
  type GameMode,
  type Language,
} from '../../country-guesser/src/index.ts';

interface GameControlsPanelProps {
  countries: Country[];
  totalCount: number;
  mode: GameMode;
  targetMode: 'random' | 'specific';
  selectedTargetCode: string;
  selectedDifficulties: DifficultyLevel[];
  unit: DistanceUnit;
  language: Language;
  limitMode: 'unlimited' | 'limited';
  maxTriesInput: number;
  soundEnabled: boolean;
  revealTarget: boolean;
  onModeChange: (mode: GameMode) => void;
  onTargetModeChange: (mode: 'random' | 'specific') => void;
  onSelectedTargetChange: (code: string) => void;
  onToggleDifficulty: (level: DifficultyLevel) => void;
  onUnitChange: (unit: DistanceUnit) => void;
  onLanguageChange: (language: Language) => void;
  onLimitModeChange: (mode: 'unlimited' | 'limited') => void;
  onMaxTriesChange: (tries: number) => void;
  onToggleSound: () => void;
  onToggleRevealTarget: () => void;
  onApplyAndRestart: () => void;
}

export function GameControlsPanel({
  countries,
  totalCount,
  mode,
  targetMode,
  selectedTargetCode,
  selectedDifficulties,
  unit,
  language,
  limitMode,
  maxTriesInput,
  soundEnabled,
  revealTarget,
  onModeChange,
  onTargetModeChange,
  onSelectedTargetChange,
  onToggleDifficulty,
  onUnitChange,
  onLanguageChange,
  onLimitModeChange,
  onMaxTriesChange,
  onToggleSound,
  onToggleRevealTarget,
  onApplyAndRestart,
}: GameControlsPanelProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const featuredNations = countries.filter((c) => c.featured);

  const isAllDifficulty =
    selectedDifficulties.length === 0 || selectedDifficulties.length === 5;
  const sortedDifficulties = [...selectedDifficulties].sort((a, b) => a - b);

  const difficultyAccent: Record<DifficultyLevel, string> = {
    1: 'accent-emerald-600 text-emerald-700',
    2: 'accent-teal-600 text-teal-700',
    3: 'accent-amber-600 text-amber-700',
    4: 'accent-orange-600 text-orange-700',
    5: 'accent-rose-600 text-rose-700',
  };

  const modeShortLabel: Record<GameMode, string> = {
    world: 'World',
    catalonia: 'Cat. Towns',
    'catalonia-comarques': 'Comarques',
    'israel-municipalities': 'Israel',
  };

  const diffSummary = isAllDifficulty ? 'All D' : `D${sortedDifficulties.join(',')}`;

  const summaryLabel = `${modeShortLabel[mode]} · ${diffSummary} · ${
    targetMode === 'random' ? 'Random' : selectedTargetCode
  } · ${
    limitMode === 'unlimited' ? 'Unlimited' : `${maxTriesInput} ${maxTriesInput === 1 ? 'try' : 'tries'}`
  } · ${unit} · ${language.toUpperCase()}`;

  return (
    <section
      aria-label="Game engine configuration"
      className="rounded-2xl border border-slate-200 bg-white md:rounded-xl"
    >
      {/* Mobile collapsible summary bar */}
      <button
        type="button"
        onClick={() => setMobileExpanded((prev) => !prev)}
        aria-expanded={mobileExpanded}
        className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left md:hidden"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="block text-sm font-semibold text-slate-900">Library Controls</span>
            <span className="block truncate font-mono text-xs text-slate-500">
              {summaryLabel}
            </span>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-blue-700">
          <span>{mobileExpanded ? 'Hide' : 'Configure'}</span>
          {mobileExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </span>
      </button>

      {/* Panel body: toggleable on mobile, always visible on md+ */}
      <div
        className={`${
          mobileExpanded ? 'block border-t border-slate-200' : 'hidden'
        } p-4 sm:p-5 md:block md:border-t-0`}
      >
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 md:flex-row md:items-center md:justify-between md:gap-4">
          <div className="hidden md:block">
            <h2 className="text-base font-semibold text-slate-900">Library Controls</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Configure constructor parameters for{' '}
              <span className="font-mono">new CountryGuesser(options)</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 md:flex md:items-center">
            <button
              type="button"
              onClick={onToggleRevealTarget}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 md:min-h-[40px] md:rounded-lg whitespace-nowrap shrink-0"
            >
              {revealTarget ? <EyeOff className="h-4 w-4 md:h-3.5 md:w-3.5" /> : <Eye className="h-4 w-4 md:h-3.5 md:w-3.5" />}
              <span>{revealTarget ? 'Hide Target' : 'Peek Target'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 md:min-h-[40px] md:rounded-lg whitespace-nowrap shrink-0"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 md:h-3.5 md:w-3.5" /> : <VolumeX className="h-4 w-4 md:h-3.5 md:w-3.5" />}
              <span>{soundEnabled ? 'Audio On' : 'Muted'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onApplyAndRestart();
                setMobileExpanded(false);
              }}
              className="col-span-2 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-800 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 md:col-span-1 md:min-h-[40px] md:rounded-lg md:text-xs whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4 md:h-3.5 md:w-3.5" />
              <span>Apply &amp; Start Round</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="text-xs font-semibold text-slate-700">
            Dataset Mode (<span className="font-mono font-normal">mode</span>)
          </div>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 sm:grid-cols-4 sm:w-auto md:rounded-lg">
            {(
              [
                { id: 'world', label: 'World' },
                { id: 'catalonia', label: 'Cat. Municipis' },
                { id: 'catalonia-comarques', label: 'Comarques' },
                { id: 'israel-municipalities', label: 'Israel' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onModeChange(opt.id)}
                className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors md:min-h-[32px] md:rounded-md whitespace-nowrap shrink-0 ${
                  mode === opt.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="text-xs font-semibold text-slate-700">
            Difficulty (<span className="font-mono font-normal">difficulties</span>)
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <div
              role="group"
              aria-label="Select difficulty levels"
              className="grid grid-cols-5 gap-1.5 sm:flex sm:items-center"
            >
              {([1, 2, 3, 4, 5] as const).map((level) => {
                const checked = selectedDifficulties.includes(level);
                return (
                  <label
                    key={level}
                    className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors select-none md:min-h-[32px] md:px-3 whitespace-nowrap shrink-0 ${
                      checked
                        ? 'border-slate-900 bg-slate-50 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleDifficulty(level)}
                      className={`h-3.5 w-3.5 rounded ${difficultyAccent[level]}`}
                    />
                    <span className="font-mono tabular-nums">{level}</span>
                  </label>
                );
              })}
            </div>
            <span className="text-xs text-slate-500">
              {isAllDifficulty
                ? `All entries active (${totalCount} — check 1–4 levels to filter)`
                : `${countries.length} of ${totalCount} entries (levels ${sortedDifficulties.join(', ')})`}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          {/* Target Country / Municipality / Comarca Option */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              {mode === 'catalonia-comarques'
                ? 'Target Comarca'
                : mode === 'catalonia' || mode === 'israel-municipalities'
                  ? 'Target Municipality'
                  : 'Target Country'}{' '}
              (<span className="font-mono font-normal">targetCountry</span>)
            </label>
            <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 md:rounded-lg">
              <button
                type="button"
                onClick={() => onTargetModeChange('random')}
                className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors md:min-h-[32px] md:rounded-md md:px-3 whitespace-nowrap ${
                  targetMode === 'random'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {mode === 'catalonia-comarques'
                  ? 'Random Comarca'
                  : mode === 'catalonia' || mode === 'israel-municipalities'
                    ? 'Random Town'
                    : 'Random Nation'}
              </button>
              <button
                type="button"
                onClick={() => onTargetModeChange('specific')}
                className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors md:min-h-[32px] md:rounded-md md:px-3 whitespace-nowrap ${
                  targetMode === 'specific'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Specific Target
              </button>
            </div>

            {targetMode === 'specific' ? (
              <div className="mt-2.5 space-y-2">
                <select
                  value={selectedTargetCode}
                  onChange={(e) => onSelectedTargetChange(e.target.value)}
                  aria-label="Select specific target"
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900 focus:border-blue-600 focus:outline-none md:min-h-[40px] md:rounded-lg md:text-sm"
                >
                  <optgroup
                    label={
                      mode === 'catalonia-comarques'
                        ? 'Major Comarques'
                        : mode === 'catalonia'
                          ? 'Capitals & Major Cities'
                          : mode === 'israel-municipalities'
                            ? 'Major Cities & Towns'
                            : 'Featured Nations'
                    }
                  >
                    {featuredNations.map((c) => (
                      <option key={`feat-${c.code}`} value={c.name}>
                        {getLocalizedCountryName(c, language)} ({c.code})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup
                    label={
                      mode === 'catalonia-comarques'
                        ? 'All Comarques'
                        : mode === 'catalonia' || mode === 'israel-municipalities'
                          ? 'All Municipalities'
                          : 'All Countries & Nations'
                    }
                  >
                    {countries.map((c) => (
                      <option key={c.code} value={c.name}>
                        {getLocalizedCountryName(c, language)} ({c.code})
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            ) : (
              <p className="mt-2.5 text-xs text-slate-500">
                {mode === 'catalonia-comarques'
                  ? `Randomly chosen from ${countries.length}${isAllDifficulty ? ' official' : ' filtered'} comarques of Catalonia.`
                  : mode === 'catalonia'
                    ? `Randomly chosen from ${countries.length}${isAllDifficulty ? ' official' : ' filtered'} municipalities of Catalonia.`
                    : mode === 'israel-municipalities'
                      ? `Randomly chosen from ${countries.length}${isAllDifficulty ? ' well-known' : ' filtered'} cities & towns of Israel.`
                      : `Omitted from options — randomly chosen from ${countries.length}${isAllDifficulty ? ' all' : ' filtered'} countries & nations.`}
              </p>
            )}
          </div>

          {/* Max Guess Tries Option */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Guess Limit (<span className="font-mono font-normal">maxGuessTries</span>)
            </label>
            <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 md:rounded-lg">
              <button
                type="button"
                onClick={() => onLimitModeChange('unlimited')}
                className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors md:min-h-[32px] md:rounded-md md:px-3 whitespace-nowrap ${
                  limitMode === 'unlimited'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Unlimited
              </button>
              <button
                type="button"
                onClick={() => onLimitModeChange('limited')}
                className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors md:min-h-[32px] md:rounded-md md:px-3 whitespace-nowrap ${
                  limitMode === 'limited'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Limited Tries
              </button>
            </div>

            {limitMode === 'limited' ? (
              <div className="mt-2.5 flex items-center gap-3">
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={25}
                  value={maxTriesInput}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(25, Number(e.target.value) || 1));
                    onMaxTriesChange(val);
                  }}
                  aria-label="Maximum guess tries"
                  className="min-h-[44px] w-24 rounded-xl border border-slate-300 bg-white px-3 font-mono text-base tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none md:min-h-[40px] md:rounded-lg md:text-sm"
                />
                <span className="text-xs text-slate-500">
                  Locks round on loss after {maxTriesInput}{' '}
                  {maxTriesInput === 1 ? 'try' : 'tries'}
                </span>
              </div>
            ) : (
              <p className="mt-2.5 text-xs text-slate-500">
                Omitted from options — player can retry until the nation is guessed correctly.
              </p>
            )}
          </div>

          {/* Distance Unit Option */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Distance Unit (<span className="font-mono font-normal">unit</span>)
            </label>
            <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 md:rounded-lg">
              <button
                type="button"
                onClick={() => onUnitChange('km')}
                className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors md:min-h-[32px] md:rounded-md md:px-3 whitespace-nowrap ${
                  unit === 'km'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Kilometers (km)
              </button>
              <button
                type="button"
                onClick={() => onUnitChange('miles')}
                className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors md:min-h-[32px] md:rounded-md md:px-3 whitespace-nowrap ${
                  unit === 'miles'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Miles (mi)
              </button>
            </div>
            <p className="mt-2.5 text-xs text-slate-500">
              Calls <span className="font-mono">game.setUnit('{unit}')</span> immediately for next
              guesses and round resets.
            </p>
          </div>

          {/* Language Option */}
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Language (<span className="font-mono font-normal">language</span>)
            </label>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 md:rounded-lg">
              {(
                [
                  { code: 'en', label: 'EN' },
                  { code: 'ca', label: 'Català' },
                  { code: 'he', label: 'עברית' },
                ] as const
              ).map(({ code, label }) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onLanguageChange(code)}
                  className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors md:min-h-[32px] md:rounded-md whitespace-nowrap ${
                    language === code
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-xs text-slate-500">
              Calls <span className="font-mono">game.setLanguage('{language}')</span> for names and
              directions.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
