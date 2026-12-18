import { useState } from 'react';
import type { Country, GameStatus, GuessResult } from '../../country-guesser/src/index.ts';

interface WorldCoordinateMapProps {
  countries: Country[];
  attempts: GuessResult[];
  targetCountry: Country;
  status: GameStatus;
  revealTarget: boolean;
  onSelectCountry: (countryName: string) => void;
}

const SVG_WIDTH = 960;
const SVG_HEIGHT = 480;

function projectLonLat(lon: number, lat: number): { x: number; y: number } {
  const x = ((lon + 180) / 360) * SVG_WIDTH;
  const y = ((90 - lat) / 180) * SVG_HEIGHT;
  return { x, y };
}

function getMarkerColor(proximity: number, isCorrect: boolean): string {
  if (isCorrect) return '#059669';
  if (proximity >= 85) return '#D97706';
  if (proximity >= 60) return '#2563EB';
  return '#64748B';
}

export function WorldCoordinateMap({
  countries,
  attempts,
  targetCountry,
  status,
  revealTarget,
  onSelectCountry,
}: WorldCoordinateMapProps) {
  const [hoveredCountry, setHoveredCountry] = useState<Country | null>(null);

  const attemptByCode = new Map<string, GuessResult>();
  for (const attempt of attempts) {
    attemptByCode.set(attempt.guessedCountry.code, attempt);
  }

  const shouldShowTarget = status !== 'playing' || revealTarget;
  const targetPoint = projectLonLat(targetCountry.longitude, targetCountry.latitude);
  const latestGuess = attempts.length > 0 ? attempts[attempts.length - 1] : null;

  const lonLines = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];
  const latLines = [-60, -30, 0, 30, 60];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white md:rounded-xl">
      <div className="flex flex-col gap-1 border-b border-slate-200 px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-600">
          <span className="font-semibold text-slate-900">Global Coordinate Atlas</span>
          <span aria-hidden="true">·</span>
          <span>{countries.length} plotted nations</span>
          {hoveredCountry && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-blue-700">
                {hoveredCountry.name} ({hoveredCountry.latitude.toFixed(2)}°,{' '}
                {hoveredCountry.longitude.toFixed(2)}°)
              </span>
            </>
          )}
        </div>
        <div className="text-xs text-slate-500">
          <span className="md:hidden">Swipe map &amp; tap any coordinate to guess</span>
          <span className="hidden md:inline">Click any coordinate to guess</span>
        </div>
      </div>

      <div className="relative overflow-x-auto bg-[#F8FAFC] touch-pan-x">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="block h-auto w-full min-w-[680px] select-none md:min-w-0"
          role="img"
          aria-label="Interactive world coordinate atlas showing guessed nations and compass vectors"
        >
          {/* Cartographic graticule grid */}
          {lonLines.map((lon) => {
            const { x } = projectLonLat(lon, 0);
            return (
              <line
                key={`lon-${lon}`}
                x1={x}
                y1={0}
                x2={x}
                y2={SVG_HEIGHT}
                stroke={lon === 0 ? '#CBD5E1' : '#E2E8F0'}
                strokeWidth={lon === 0 ? 1 : 0.75}
                strokeDasharray={lon === 0 ? undefined : '3 3'}
              />
            );
          })}
          {latLines.map((lat) => {
            const { y } = projectLonLat(0, lat);
            return (
              <line
                key={`lat-${lat}`}
                x1={0}
                y1={y}
                x2={SVG_WIDTH}
                y2={y}
                stroke={lat === 0 ? '#CBD5E1' : '#E2E8F0'}
                strokeWidth={lat === 0 ? 1 : 0.75}
                strokeDasharray={lat === 0 ? undefined : '3 3'}
              />
            );
          })}

          {/* Coordinate labels */}
          <text x={8} y={projectLonLat(0, 0).y - 6} className="fill-slate-400 font-mono text-[9px]">
            0° EQ
          </text>
          <text x={projectLonLat(0, 0).x + 6} y={14} className="fill-slate-400 font-mono text-[9px]">
            0° PM
          </text>

          {/* All nations base layer */}
          {countries.map((country) => {
            const { x, y } = projectLonLat(country.longitude, country.latitude);
            const guessed = attemptByCode.get(country.code);
            const isHovered = hoveredCountry?.code === country.code;

            if (guessed) return null;

            return (
              <g
                key={country.code}
                className={status === 'playing' ? 'cursor-pointer' : 'cursor-default'}
                onMouseEnter={() => setHoveredCountry(country)}
                onMouseLeave={() => setHoveredCountry(null)}
                onClick={() => {
                  if (status === 'playing') {
                    onSelectCountry(country.name);
                  }
                }}
              >
                {/* Invisible expanded touch hitbox */}
                <circle cx={x} cy={y} r={10} fill="transparent" />
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? 6 : country.featured ? 4.2 : 2.8}
                  fill={isHovered ? '#1D4ED8' : country.featured ? '#475569' : '#94A3B8'}
                  fillOpacity={isHovered ? 0.95 : country.featured ? 0.85 : 0.55}
                  stroke={country.featured ? '#FFFFFF' : 'none'}
                  strokeWidth={country.featured ? 1 : 0}
                />
                {country.featured && (
                  <text
                    x={x + 6}
                    y={y + 3}
                    className="pointer-events-none fill-slate-500 text-[8.5px] font-medium"
                  >
                    {country.name}
                  </text>
                )}
              </g>
            );
          })}

          {/* Path connecting guesses sequentially */}
          {attempts.length > 1 &&
            attempts.slice(1).map((attempt, idx) => {
              const prev = attempts[idx];
              const p1 = projectLonLat(
                prev.guessedCountry.longitude,
                prev.guessedCountry.latitude,
              );
              const p2 = projectLonLat(
                attempt.guessedCountry.longitude,
                attempt.guessedCountry.latitude,
              );
              return (
                <line
                  key={`trail-${attempt.guessNumber}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="#94A3B8"
                  strokeWidth={1.25}
                  strokeDasharray="4 3"
                />
              );
            })}

          {/* Direction ray from latest guess when still playing */}
          {status === 'playing' &&
            latestGuess &&
            latestGuess.relativePosition.bearingDegrees !== null && (
              <g>
                {(() => {
                  const origin = projectLonLat(
                    latestGuess.guessedCountry.longitude,
                    latestGuess.guessedCountry.latitude,
                  );
                  const rad = (latestGuess.relativePosition.bearingDegrees * Math.PI) / 180;
                  const rayLen = 46;
                  const tx = origin.x + Math.sin(rad) * rayLen;
                  const ty = origin.y - Math.cos(rad) * rayLen;
                  return (
                    <line
                      x1={origin.x}
                      y1={origin.y}
                      x2={tx}
                      y2={ty}
                      stroke="#1D4ED8"
                      strokeWidth={2}
                      strokeLinecap="round"
                    />
                  );
                })()}
              </g>
            )}

          {/* Target line + marker when revealed */}
          {shouldShowTarget && latestGuess && !latestGuess.isCorrect && (
            <line
              x1={
                projectLonLat(
                  latestGuess.guessedCountry.longitude,
                  latestGuess.guessedCountry.latitude,
                ).x
              }
              y1={
                projectLonLat(
                  latestGuess.guessedCountry.longitude,
                  latestGuess.guessedCountry.latitude,
                ).y
              }
              x2={targetPoint.x}
              y2={targetPoint.y}
              stroke="#059669"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
          )}

          {/* Guessed nation markers */}
          {attempts.map((attempt) => {
            const { x, y } = projectLonLat(
              attempt.guessedCountry.longitude,
              attempt.guessedCountry.latitude,
            );
            const color = getMarkerColor(attempt.proximityPercentage, attempt.isCorrect);
            const isLatest = latestGuess?.guessNumber === attempt.guessNumber;

            return (
              <g
                key={`guess-${attempt.guessNumber}`}
                onMouseEnter={() => setHoveredCountry(attempt.guessedCountry)}
                onMouseLeave={() => setHoveredCountry(null)}
              >
                {isLatest && (
                  <circle
                    cx={x}
                    cy={y}
                    r={12}
                    fill="none"
                    stroke={color}
                    strokeWidth={1.25}
                    strokeOpacity={0.45}
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={7.5}
                  fill={color}
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                />
                <text
                  x={x}
                  y={y + 3}
                  textAnchor="middle"
                  className="pointer-events-none fill-white font-mono text-[8.5px] font-bold"
                >
                  {attempt.guessNumber}
                </text>
              </g>
            );
          })}

          {/* Target reveal pin */}
          {shouldShowTarget && (
            <g>
              <circle
                cx={targetPoint.x}
                cy={targetPoint.y}
                r={14}
                fill="#059669"
                fillOpacity={0.14}
              />
              <circle
                cx={targetPoint.x}
                cy={targetPoint.y}
                r={6.5}
                fill="#059669"
                stroke="#FFFFFF"
                strokeWidth={2}
              />
              <rect
                x={Math.min(SVG_WIDTH - 130, targetPoint.x + 10)}
                y={Math.max(10, targetPoint.y - 11)}
                width={Math.max(70, targetCountry.name.length * 6.5 + 18)}
                height={20}
                rx={4}
                fill="#0F172A"
              />
              <text
                x={Math.min(SVG_WIDTH - 130, targetPoint.x + 10) + 8}
                y={Math.max(10, targetPoint.y - 11) + 13}
                className="fill-white text-[10px] font-semibold"
              >
                Target: {targetCountry.name}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
