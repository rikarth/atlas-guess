import {
  getLocalizedCountryName,
  type Country,
  type GameStatus,
  type GuessResult,
  type Language,
} from '../../country-guesser/src/index.ts';
import {
  CATALONIA_COMARCA_BORDER_PATHS,
  CATALONIA_LAND_PATHS,
  CAT_MAP_HEIGHT,
  CAT_MAP_WIDTH,
  projectCataloniaLonLat,
} from '../utils/cataloniaMapPaths.ts';

interface CataloniaCoordinateMapProps {
  municipalities: Country[];
  attempts: GuessResult[];
  targetCountry: Country;
  status: GameStatus;
  revealTarget: boolean;
  language?: Language;
  variant?: 'municipalities' | 'comarques';
}

function getMarkerColors(proximity: number, isCorrect: boolean): { fill: string; ring: string } {
  if (isCorrect) return { fill: '#10B981', ring: '#A7F3D0' };
  if (proximity >= 85) return { fill: '#F59E0B', ring: '#FDE68A' };
  if (proximity >= 60) return { fill: '#3B82F6', ring: '#BFDBFE' };
  return { fill: '#64748B', ring: '#CBD5E1' };
}

function CloudTuft({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      className="pointer-events-none"
      aria-hidden="true"
    >
      <path
        d="M-24,8 C-28,8 -31,4 -28,0 C-26,-3 -22,-3 -20,-1 C-19,-7 -12,-11 -5,-9 C-1,-14 8,-14 13,-8 C17,-9 22,-6 22,-1 C26,-1 29,2 28,6 C27,8 25,8 23,8 Z"
        fill="#FFFFFF"
        fillOpacity={0.92}
        stroke="#7BA0B5"
        strokeWidth={1.15}
        strokeLinejoin="round"
      />
      <path
        d="M-22,7 L22,7 C24,7 26,6 26,4 C22,5 18,4 14,5 C8,6 0,5 -8,6 C-14,6 -19,5 -22,7 Z"
        fill="#DCEEF7"
      />
    </g>
  );
}

function WaveCurl({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      d={`M${x},${y} Q${x + 6 * scale},${y - 4 * scale} ${x + 12 * scale},${y} T${x + 24 * scale},${y}`}
      fill="none"
      stroke="#78AFC6"
      strokeWidth={1.2}
      strokeLinecap="round"
      opacity={0.55}
      aria-hidden="true"
    />
  );
}

function SparkleStar({ x, y, size = 5 }: { x: number; y: number; size?: number }) {
  return (
    <path
      d={`M${x},${y - size} L${x + size * 0.28},${y - size * 0.28} L${x + size},${y} L${x + size * 0.28},${y + size * 0.28} L${x},${y + size} L${x - size * 0.28},${y + size * 0.28} L${x - size},${y} L${x - size * 0.28},${y - size * 0.28} Z`}
      fill="#FFFFFF"
      opacity={0.82}
      aria-hidden="true"
    />
  );
}

export function CataloniaCoordinateMap({
  municipalities,
  attempts,
  targetCountry,
  status,
  revealTarget,
  language = 'ca',
  variant = 'municipalities',
}: CataloniaCoordinateMapProps) {
  const attemptByCode = new Map<string, GuessResult>();
  for (const attempt of attempts) {
    attemptByCode.set(attempt.guessedCountry.code, attempt);
  }

  const shouldShowTarget = status !== 'playing' || revealTarget;
  const targetPoint = projectCataloniaLonLat(targetCountry.longitude, targetCountry.latitude);
  const latestGuess = attempts.length > 0 ? attempts[attempts.length - 1] : null;

  const lonLines = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0];
  const latLines = [40.5, 41.0, 41.5, 42.0, 42.5];

  const localizedTarget = getLocalizedCountryName(targetCountry, language);
  const targetPrefix = language === 'ca' ? 'Objectiu' : language === 'he' ? 'יעד' : 'Target';
  const bubbleLabel = `${targetPrefix}: ${localizedTarget}`;
  const bubbleWidth = Math.max(96, bubbleLabel.length * (language === 'he' ? 7 : 6.4) + 24);
  const bubbleHeight = 24;
  const placeLeft = targetPoint.x + bubbleWidth + 16 > CAT_MAP_WIDTH;
  const bubbleX = placeLeft
    ? Math.max(8, targetPoint.x - bubbleWidth - 12)
    : Math.min(CAT_MAP_WIDTH - bubbleWidth - 8, targetPoint.x + 12);
  const bubbleY = Math.max(
    8,
    Math.min(CAT_MAP_HEIGHT - bubbleHeight - 8, targetPoint.y - bubbleHeight / 2),
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-[#B8D2DF] bg-white shadow-xs md:rounded-xl">
      <div className="flex flex-col gap-1 border-b border-[#DCEBF2] bg-[#F7FBFE] px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-600">
          <span className="font-semibold text-slate-900">
            {language === 'ca'
              ? 'Atles Il·lustrat de Catalunya'
              : language === 'he'
                ? 'אטלס קטלוניה מאויר'
                : 'Illustrated Catalonia Atlas'}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span>
            {municipalities.length}{' '}
            {variant === 'comarques'
              ? language === 'ca'
                ? 'comarques situades'
                : language === 'he'
                  ? 'מחוזות מסומנים'
                  : 'plotted comarques'
              : language === 'ca'
                ? 'municipis situats'
                : language === 'he'
                  ? 'יישובים מסומנים'
                  : 'plotted municipalities'}
          </span>
        </div>
        <div className="text-xs text-slate-500 md:hidden">
          <span>
            {language === 'ca' ? 'Llisca horitzontalment per explorar' : 'Swipe horizontally to explore'}
          </span>
        </div>
      </div>

      <div className="relative overflow-x-auto bg-[#CBEAF4] touch-pan-x">
        <svg
          viewBox={`0 0 ${CAT_MAP_WIDTH} ${CAT_MAP_HEIGHT}`}
          className="block h-auto w-full min-w-[600px] select-none md:min-w-0"
          role="img"
          aria-label="Illustrated map of Catalonia showing municipalities, guessed markers, and directional bearing vectors"
        >
          <defs>
            <clipPath id="cat-atlas-clip">
              <rect x={0} y={0} width={CAT_MAP_WIDTH} height={CAT_MAP_HEIGHT} />
            </clipPath>

            {/* Soft sunlit anime sky-aqua ocean/background gradient (matches WorldCoordinateMap) */}
            <linearGradient id="cat-ocean-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#DFF4FB" />
              <stop offset="52%" stopColor="#C8E8F4" />
              <stop offset="100%" stopColor="#B3DCEE" />
            </linearGradient>

            {/* Warm pastel cream-sage cel-shaded landmass gradient (matches WorldCoordinateMap) */}
            <linearGradient id="cat-land-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FAF7EA" />
              <stop offset="55%" stopColor="#F1F3E1" />
              <stop offset="100%" stopColor="#E3ECD6" />
            </linearGradient>

            {/* Subtle manga screentone halftone dot pattern */}
            <pattern
              id="cat-manga-halftone"
              width="12"
              height="12"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="0.9" fill="#7AB1C9" fillOpacity="0.22" />
              <circle cx="8" cy="8" r="0.7" fill="#7AB1C9" fillOpacity="0.16" />
            </pattern>

            {/* Soft arrow marker for direction ray */}
            <marker
              id="cat-bearing-arrow"
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path
                d="M1,1.5 L8.5,5 L1,8.5 L2.8,5 Z"
                fill="#1D4ED8"
                stroke="#FFFFFF"
                strokeWidth="0.6"
                strokeLinejoin="round"
              />
            </marker>
          </defs>

          <g clipPath="url(#cat-atlas-clip)">
            {/* Ocean / backdrop */}
            <rect
              x={0}
              y={0}
              width={CAT_MAP_WIDTH}
              height={CAT_MAP_HEIGHT}
              fill="url(#cat-ocean-gradient)"
            />
            <rect
              x={0}
              y={0}
              width={CAT_MAP_WIDTH}
              height={CAT_MAP_HEIGHT}
              fill="url(#cat-manga-halftone)"
            />

            {/* Soft pastel graticule lines */}
            {lonLines.map((lon) => {
              const { x } = projectCataloniaLonLat(lon, 41.5);
              return (
                <line
                  key={`cat-lon-${lon}`}
                  x1={x}
                  y1={0}
                  x2={x}
                  y2={CAT_MAP_HEIGHT}
                  stroke="#94C0D3"
                  strokeWidth={0.75}
                  strokeOpacity={0.42}
                  strokeDasharray="2 5"
                />
              );
            })}
            {latLines.map((lat) => {
              const { y } = projectCataloniaLonLat(1.5, lat);
              return (
                <line
                  key={`cat-lat-${lat}`}
                  x1={0}
                  y1={y}
                  x2={CAT_MAP_WIDTH}
                  y2={y}
                  stroke="#94C0D3"
                  strokeWidth={0.75}
                  strokeOpacity={0.42}
                  strokeDasharray="2 5"
                />
              );
            })}

            {/* Subtle illustrated compass ornament in the Mediterranean Sea */}
            <g transform="translate(838, 468)" opacity={0.46} aria-hidden="true">
              <circle
                cx={0}
                cy={0}
                r={26}
                fill="#FFFFFF"
                fillOpacity={0.35}
                stroke="#5D8EA8"
                strokeWidth={1.15}
                strokeDasharray="3 3"
              />
              <circle cx={0} cy={0} r={18} fill="none" stroke="#5D8EA8" strokeWidth={0.8} />
              <polygon points="0,-22 4.2,0 0,3 -4.2,0" fill="#5D8EA8" />
              <polygon points="0,22 3.2,0 0,-3 -3.2,0" fill="#9EC6D8" />
              <polygon points="22,0 0,3 -3,0 0,-3" fill="#7CA8BF" />
              <polygon points="-22,0 0,3 3,0 0,-3" fill="#9EC6D8" />
              <circle cx={0} cy={0} r={2.5} fill="#FFFFFF" stroke="#5D8EA8" strokeWidth={1} />
              <text x={0} y={-29} textAnchor="middle" className="fill-[#4E7E97] text-[8.5px] font-bold">
                N
              </text>
            </g>

            {/* Playful soft waves & manga sparkles in surrounding space */}
            <WaveCurl x={764} y={295} scale={1.05} />
            <WaveCurl x={820} y={358} scale={0.95} />
            <WaveCurl x={690} y={448} scale={1.1} />
            <WaveCurl x={548} y={525} scale={1.0} />
            <WaveCurl x={64} y={136} scale={0.95} />
            <WaveCurl x={102} y={482} scale={0.9} />

            <SparkleStar x={818} y={118} size={6} />
            <SparkleStar x={872} y={232} size={4.8} />
            <SparkleStar x={744} y={388} size={5.2} />
            <SparkleStar x={122} y={266} size={5} />
            <SparkleStar x={190} y={518} size={4.6} />

            {/* Cel-shaded drop shadow behind Catalonia silhouette (illustrated sticker pop) */}
            <g transform="translate(0, 4.5)" aria-hidden="true">
              {CATALONIA_LAND_PATHS.map((d, i) => (
                <path key={`cat-shadow-${i}`} d={d} fill="#76ABC2" fillOpacity={0.52} />
              ))}
            </g>

            {/* Catalonia pastel landmass (including Llívia) */}
            <g aria-hidden="true">
              {CATALONIA_LAND_PATHS.map((d, i) => (
                <path
                  key={`cat-land-${i}`}
                  d={d}
                  fill="url(#cat-land-gradient)"
                  stroke="#4B6073"
                  strokeWidth={1.35}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ))}
            </g>

            {/* Soft inner comarca borders */}
            <g aria-hidden="true">
              {CATALONIA_COMARCA_BORDER_PATHS.map((d, i) => (
                <path
                  key={`cat-comarca-${i}`}
                  d={d}
                  fill="none"
                  stroke="#B2C3AD"
                  strokeWidth={0.85}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ))}
            </g>

            {/* Fluffy illustrated manga clouds tucked around Catalonia */}
            <CloudTuft x={126} y={96} scale={0.88} />
            <CloudTuft x={846} y={178} scale={0.92} />
            <CloudTuft x={72} y={366} scale={0.78} />
            <CloudTuft x={696} y={536} scale={0.84} />

            {/* Uniform, non-clickable municipality dots (featured municipalities match all others, no labels) */}
            <g aria-hidden="true">
              {municipalities.map((muni) => {
                if (attemptByCode.has(muni.code)) return null;
                const { x, y } = projectCataloniaLonLat(muni.longitude, muni.latitude);
                return (
                  <circle
                    key={muni.code}
                    cx={x}
                    cy={y}
                    r={variant === 'comarques' ? 2.6 : 1.45}
                    fill="#4E6275"
                    fillOpacity={variant === 'comarques' ? 0.6 : 0.48}
                  />
                );
              })}
            </g>

            {/* Dashed hand-drawn trail connecting guesses sequentially */}
            {attempts.length > 1 &&
              attempts.slice(1).map((attempt, idx) => {
                const prev = attempts[idx];
                const p1 = projectCataloniaLonLat(
                  prev.guessedCountry.longitude,
                  prev.guessedCountry.latitude,
                );
                const p2 = projectCataloniaLonLat(
                  attempt.guessedCountry.longitude,
                  attempt.guessedCountry.latitude,
                );
                return (
                  <line
                    key={`cat-trail-${attempt.guessNumber}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#475569"
                    strokeWidth={1.6}
                    strokeOpacity={0.65}
                    strokeDasharray="5 4"
                    strokeLinecap="round"
                  />
                );
              })}

            {/* Directional bearing ray from latest guess while playing */}
            {status === 'playing' &&
              latestGuess &&
              latestGuess.relativePosition.bearingDegrees !== null && (
                <g>
                  {(() => {
                    const origin = projectCataloniaLonLat(
                      latestGuess.guessedCountry.longitude,
                      latestGuess.guessedCountry.latitude,
                    );
                    const rad = (latestGuess.relativePosition.bearingDegrees * Math.PI) / 180;
                    const rayLen = 54;
                    const tx = origin.x + Math.sin(rad) * rayLen;
                    const ty = origin.y - Math.cos(rad) * rayLen;
                    return (
                      <line
                        x1={origin.x}
                        y1={origin.y}
                        x2={tx}
                        y2={ty}
                        stroke="#1D4ED8"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        markerEnd="url(#cat-bearing-arrow)"
                      />
                    );
                  })()}
                </g>
              )}

            {/* Dashed emerald connector line when target is revealed */}
            {shouldShowTarget && latestGuess && !latestGuess.isCorrect && (
              <line
                x1={
                  projectCataloniaLonLat(
                    latestGuess.guessedCountry.longitude,
                    latestGuess.guessedCountry.latitude,
                  ).x
                }
                y1={
                  projectCataloniaLonLat(
                    latestGuess.guessedCountry.longitude,
                    latestGuess.guessedCountry.latitude,
                  ).y
                }
                x2={targetPoint.x}
                y2={targetPoint.y}
                stroke="#059669"
                strokeWidth={1.8}
                strokeDasharray="5 4"
                strokeLinecap="round"
              />
            )}

            {/* Illustrated numbered guess pin tokens */}
            {attempts.map((attempt) => {
              const { x, y } = projectCataloniaLonLat(
                attempt.guessedCountry.longitude,
                attempt.guessedCountry.latitude,
              );
              const { fill, ring } = getMarkerColors(
                attempt.proximityPercentage,
                attempt.isCorrect,
              );
              const isLatest = latestGuess?.guessNumber === attempt.guessNumber;

              return (
                <g key={`cat-guess-${attempt.guessNumber}`}>
                  {isLatest && (
                    <circle
                      cx={x}
                      cy={y}
                      r={13}
                      fill={ring}
                      fillOpacity={0.55}
                      stroke={fill}
                      strokeWidth={1.25}
                    />
                  )}
                  <circle cx={x} cy={y + 1.5} r={8.2} fill="#334155" fillOpacity={0.28} />
                  <circle
                    cx={x}
                    cy={y}
                    r={8}
                    fill={fill}
                    stroke="#FFFFFF"
                    strokeWidth={1.75}
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r={8.4}
                    fill="none"
                    stroke="#334155"
                    strokeWidth={0.75}
                  />
                  <text
                    x={x}
                    y={y + 3.2}
                    textAnchor="middle"
                    className="pointer-events-none fill-white font-mono text-[8.5px] font-bold"
                  >
                    {attempt.guessNumber}
                  </text>
                </g>
              );
            })}

            {/* Target reveal marker + manga sticker speech bubble */}
            {shouldShowTarget && (
              <g>
                <circle
                  cx={targetPoint.x}
                  cy={targetPoint.y}
                  r={15}
                  fill="#10B981"
                  fillOpacity={0.22}
                />
                <circle
                  cx={targetPoint.x}
                  cy={targetPoint.y + 1.5}
                  r={7.5}
                  fill="#064E3B"
                  fillOpacity={0.25}
                />
                <circle
                  cx={targetPoint.x}
                  cy={targetPoint.y}
                  r={7}
                  fill="#10B981"
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
                <circle
                  cx={targetPoint.x}
                  cy={targetPoint.y}
                  r={7.5}
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth={0.85}
                />

                {/* Soft cel-shadow behind bubble */}
                <rect
                  x={bubbleX + 1.5}
                  y={bubbleY + 2}
                  width={bubbleWidth}
                  height={bubbleHeight}
                  rx={10}
                  fill="#1E293B"
                  fillOpacity={0.18}
                />
                {/* Sticker speech bubble */}
                <rect
                  x={bubbleX}
                  y={bubbleY}
                  width={bubbleWidth}
                  height={bubbleHeight}
                  rx={10}
                  fill="#FFFFFF"
                  stroke="#334155"
                  strokeWidth={1.5}
                />
                <text
                  x={bubbleX + bubbleWidth / 2}
                  y={bubbleY + 15.5}
                  textAnchor="middle"
                  direction={language === 'he' ? 'rtl' : 'ltr'}
                  className="fill-slate-900 text-[10.5px] font-bold"
                >
                  {bubbleLabel}
                </text>
              </g>
            )}
          </g>

          {/* Subtle illustrated panel frame */}
          <rect
            x={0.75}
            y={0.75}
            width={CAT_MAP_WIDTH - 1.5}
            height={CAT_MAP_HEIGHT - 1.5}
            fill="none"
            stroke="#8FB6CA"
            strokeWidth={1.5}
            pointerEvents="none"
          />
        </svg>
      </div>
    </div>
  );
}
