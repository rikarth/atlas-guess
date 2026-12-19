import type { GuessResult } from '../../country-guesser/src/index.ts';

interface CompassRoseProps {
  latestGuess: GuessResult | null;
}

export function CompassRose({ latestGuess }: CompassRoseProps) {
  const bearing = latestGuess?.relativePosition.bearingDegrees ?? null;
  const direction = latestGuess?.relativePosition.direction ?? null;
  const isWin = latestGuess?.isCorrect ?? false;

  return (
    <div className="flex items-center gap-3.5 sm:gap-5">
      <div className="relative flex h-20 w-20 shrink-0 items-center justify-center sm:h-24 sm:w-24">
        <svg
          viewBox="0 0 120 120"
          className="h-20 w-20 sm:h-24 sm:w-24"
          role="img"
          aria-label={
            latestGuess
              ? `Compass showing ${latestGuess.relativePosition.description}`
              : 'Compass awaiting first guess'
          }
        >
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          <circle
            cx="60"
            cy="60"
            r="40"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="1"
            strokeDasharray="2 3"
          />

          {/* Cardinal ticks */}
          <line x1="60" y1="8" x2="60" y2="15" stroke="#64748B" strokeWidth="1.5" />
          <line x1="60" y1="105" x2="60" y2="112" stroke="#94A3B8" strokeWidth="1" />
          <line x1="8" y1="60" x2="15" y2="60" stroke="#94A3B8" strokeWidth="1" />
          <line x1="105" y1="60" x2="112" y2="60" stroke="#94A3B8" strokeWidth="1" />

          <text x="60" y="24" textAnchor="middle" className="fill-slate-700 text-[9px] font-semibold">
            N
          </text>
          <text x="60" y="102" textAnchor="middle" className="fill-slate-400 text-[8px] font-medium">
            S
          </text>
          <text x="98" y="63" textAnchor="middle" className="fill-slate-400 text-[8px] font-medium">
            E
          </text>
          <text x="22" y="63" textAnchor="middle" className="fill-slate-400 text-[8px] font-medium">
            W
          </text>

          {isWin ? (
            <g>
              <circle cx="60" cy="60" r="18" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
              <path
                d="M52 60.5 L57.5 66 L68.5 54"
                fill="none"
                stroke="#059669"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ) : bearing !== null ? (
            <g
              style={{
                transform: `rotate(${bearing}deg)`,
                transformOrigin: '60px 60px',
                transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {/* Needle pointing North before rotation */}
              <polygon points="60,22 65,60 60,55 55,60" fill="#1D4ED8" />
              <polygon points="60,94 64,60 60,65 56,60" fill="#CBD5E1" />
              <circle cx="60" cy="60" r="4" fill="#0F172A" />
            </g>
          ) : (
            <circle cx="60" cy="60" r="4" fill="#94A3B8" />
          )}
        </svg>
      </div>

      <div className="min-w-0 flex-1">
        {!latestGuess ? (
          <div>
            <p className="text-sm font-semibold text-slate-900">Awaiting first guess</p>
            <p className="mt-1 text-xs text-slate-500">
              Submit a nation below to calculate distance and compass bearing.
            </p>
          </div>
        ) : isWin ? (
          <div>
            <p className="text-sm font-semibold text-emerald-700">Target Located · 100% Proximity</p>
            <p
              dir={latestGuess.language === 'he' ? 'rtl' : 'ltr'}
              className="mt-1 text-sm text-slate-700"
            >
              {latestGuess.relativePosition.description}
            </p>
            <p className="mt-1 font-mono text-xs tabular-nums text-slate-500">
              0 {latestGuess.unit} remaining · Exact coordinate match
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm font-semibold text-slate-900">
              <span dir={latestGuess.language === 'he' ? 'rtl' : 'ltr'}>
                {latestGuess.relativePosition.directionLabel ??
                  latestGuess.relativePosition.directionName}
              </span>{' '}
              ({direction}) ·{' '}
              <span className="font-mono tabular-nums text-blue-700">
                {bearing !== null ? `${bearing.toFixed(1)}°` : '—'}
              </span>
            </p>
            <p
              dir={latestGuess.language === 'he' ? 'rtl' : 'ltr'}
              className="mt-1 text-sm text-slate-700"
            >
              {latestGuess.relativePosition.description}
            </p>
            <p className="mt-1 font-mono text-xs tabular-nums text-slate-500">
              {latestGuess.distance.toLocaleString()} {latestGuess.unit} away ·{' '}
              {latestGuess.proximityPercentage}% proximity
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
