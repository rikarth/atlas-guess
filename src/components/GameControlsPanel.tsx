import { RotateCcw, Volume2, VolumeX, Eye, EyeOff } from 'lucide-react';
import type { Country, DistanceUnit } from '../../country-guesser/src/index.ts';

interface GameControlsPanelProps {
  countries: Country[];
  targetMode: 'random' | 'specific';
  selectedTargetCode: string;
  unit: DistanceUnit;
  limitMode: 'unlimited' | 'limited';
  maxTriesInput: number;
  soundEnabled: boolean;
  revealTarget: boolean;
  onTargetModeChange: (mode: 'random' | 'specific') => void;
  onSelectedTargetChange: (code: string) => void;
  onUnitChange: (unit: DistanceUnit) => void;
  onLimitModeChange: (mode: 'unlimited' | 'limited') => void;
  onMaxTriesChange: (tries: number) => void;
  onToggleSound: () => void;
  onToggleRevealTarget: () => void;
  onApplyAndRestart: () => void;
}

export function GameControlsPanel({
  countries,
  targetMode,
  selectedTargetCode,
  unit,
  limitMode,
  maxTriesInput,
  soundEnabled,
  revealTarget,
  onTargetModeChange,
  onSelectedTargetChange,
  onUnitChange,
  onLimitModeChange,
  onMaxTriesChange,
  onToggleSound,
  onToggleRevealTarget,
  onApplyAndRestart,
}: GameControlsPanelProps) {
  const featuredNations = countries.filter((c) => c.featured);

  return (
    <section
      aria-label="Game engine configuration"
      className="rounded-xl border border-slate-200 bg-white p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Library Controls</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Configure constructor parameters for <span className="font-mono">new CountryGuesser(options)</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleRevealTarget}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
          >
            {revealTarget ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{revealTarget ? 'Hide Target' : 'Peek Target'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>{soundEnabled ? 'Audio On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={onApplyAndRestart}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-700 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Apply &amp; Start Round</span>
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-3">
        {/* Target Country Option */}
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Target Country (<span className="font-mono font-normal">targetCountry</span>)
          </label>
          <div className="mt-2 flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => onTargetModeChange('random')}
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                targetMode === 'random'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Random Nation
            </button>
            <button
              type="button"
              onClick={() => onTargetModeChange('specific')}
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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
                aria-label="Select specific target nation"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <optgroup label="Featured Nations">
                  {featuredNations.map((c) => (
                    <option key={`feat-${c.code}`} value={c.name}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="All Countries & Nations">
                  {countries.map((c) => (
                    <option key={c.code} value={c.name}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          ) : (
            <p className="mt-2.5 text-xs text-slate-500">
              Omitted from options — randomly chosen from all {countries.length} countries &amp;
              nations.
            </p>
          )}
        </div>

        {/* Max Guess Tries Option */}
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Guess Limit (<span className="font-mono font-normal">maxGuessTries</span>)
          </label>
          <div className="mt-2 flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => onLimitModeChange('unlimited')}
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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
                min={1}
                max={25}
                value={maxTriesInput}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(25, Number(e.target.value) || 1));
                  onMaxTriesChange(val);
                }}
                aria-label="Maximum guess tries"
                className="h-10 w-24 rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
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
          <div className="mt-2 flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => onUnitChange('km')}
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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
      </div>
    </section>
  );
}
