import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  getLocalizedCountryName,
  type Country,
  type GameMode,
  type Language,
} from '../../country-guesser/src/index.ts';

interface NationDirectoryProps {
  countries: Country[];
  language?: Language;
  mode?: GameMode;
  onPlayTarget: (countryName: string) => void;
}

export function NationDirectory({
  countries,
  language = 'en',
  mode = 'world',
  onPlayTarget,
}: NationDirectoryProps) {
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<number | 'All'>('All');

  useEffect(() => {
    setRegionFilter('All');
    setDifficultyFilter('All');
    setQuery('');
  }, [mode]);

  const difficultyTextClass = (level?: number) => {
    switch (level) {
      case 1:
        return 'text-emerald-700';
      case 2:
        return 'text-teal-700';
      case 3:
        return 'text-amber-700';
      case 4:
        return 'text-orange-700';
      case 5:
        return 'text-rose-700';
      default:
        return 'text-slate-500';
    }
  };

  const regions = useMemo(() => {
    const set = new Set(countries.map((c) => c.continent));
    return ['All', 'Featured', ...Array.from(set).sort((a, b) => a.localeCompare(b, 'ca'))];
  }, [countries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries.filter((country) => {
      if (regionFilter === 'Featured' && !country.featured) return false;
      if (regionFilter !== 'All' && regionFilter !== 'Featured' && country.continent !== regionFilter) {
        return false;
      }
      if (difficultyFilter !== 'All' && country.difficulty !== difficultyFilter) {
        return false;
      }
      if (!q) return true;
      return (
        country.name.toLowerCase().includes(q) ||
        country.code.toLowerCase().includes(q) ||
        country.continent.toLowerCase().includes(q) ||
        country.translations?.ca?.toLowerCase().includes(q) ||
        country.translations?.he?.toLowerCase().includes(q) ||
        country.aliases?.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [countries, query, regionFilter, difficultyFilter]);

  return (
    <section
      id="nation-directory"
      className="rounded-2xl border border-slate-200 bg-white md:rounded-xl"
    >
      <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:px-6">
        <div>
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
            {mode === 'catalonia-comarques'
              ? 'Comarques de Catalunya Directory'
              : mode === 'catalonia'
                ? 'Municipis de Catalunya Directory'
                : mode === 'israel-municipalities'
                  ? 'Israel Municipalities Directory'
                  : 'Countries & Nations Directory'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {mode === 'catalonia-comarques' ? (
              <>
                Bundled <span className="font-mono">catalonia-comarques.json</span> dataset (
                {countries.length} official comarques with vegueria and centroid coordinates)
              </>
            ) : mode === 'catalonia' ? (
              <>
                Bundled <span className="font-mono">catalonia-municipalities.json</span> dataset (
                {countries.length} official municipalities with comarca and coordinates)
              </>
            ) : mode === 'israel-municipalities' ? (
              <>
                Bundled <span className="font-mono">israel-municipalities.json</span> dataset (
                {countries.length} well-known cities &amp; towns with district and EN/CA/HE names)
              </>
            ) : (
              <>
                Bundled <span className="font-mono">countries.json</span> dataset ({countries.length}{' '}
                entries, featuring Scotland, Wales, Catalonia, and Euskal Herria)
              </>
            )}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              mode === 'catalonia-comarques'
                ? 'Filter by comarca, vegueria, or code...'
                : mode === 'catalonia'
                  ? 'Filter by town, comarca, or code...'
                  : mode === 'israel-municipalities'
                    ? 'Filter by city, district, or code...'
                    : 'Filter by name, code, or alias...'
            }
            aria-label={
              mode === 'catalonia-comarques'
                ? 'Filter comarques directory'
                : mode === 'catalonia' || mode === 'israel-municipalities'
                  ? 'Filter municipalities directory'
                  : 'Filter nations directory'
            }
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pr-3 pl-9 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none sm:min-h-[40px] sm:rounded-lg sm:text-sm"
          />
        </div>
      </div>

      {/* Horizontal scrollable filter rails on mobile, wrapping on sm+ */}
      <div className="space-y-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 sm:px-6">
        <div className="no-scrollbar flex flex-nowrap items-center gap-1.5 overflow-x-auto sm:flex-wrap">
          {regions.map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => setRegionFilter(region)}
              className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors sm:min-h-[32px] sm:rounded-md whitespace-nowrap shrink-0 ${
                regionFilter === region
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {region}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-200/70 pt-2">
          <span className="mr-1 text-xs font-medium text-slate-500 whitespace-nowrap">
            Difficulty:
          </span>
          {(['All', 1, 2, 3, 4, 5] as const).map((lvl) => (
            <button
              key={String(lvl)}
              type="button"
              onClick={() => setDifficultyFilter(lvl)}
              className={`min-h-[36px] rounded-lg px-2.5 py-1 font-mono text-xs font-medium tabular-nums transition-colors sm:min-h-[28px] sm:rounded-md whitespace-nowrap shrink-0 ${
                difficultyFilter === lvl
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lvl === 'All' ? 'All' : `${lvl}/5`}
            </button>
          ))}
          <span className="ml-auto text-[11px] text-slate-400 whitespace-nowrap">
            1 easiest · 5 hardest
          </span>
        </div>
      </div>

      {/* Mobile-first card list view */}
      <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto md:hidden">
        {filtered.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-slate-500">
            No {mode === 'catalonia-comarques' ? 'comarques' : mode === 'catalonia' || mode === 'israel-municipalities' ? 'municipalities' : 'nations'} match &ldquo;{query}&rdquo;.
          </div>
        ) : (
          filtered.map((country) => (
            <div
              key={country.code}
              className="flex min-h-[64px] items-center justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-1.5">
                  <span
                    dir={language === 'he' ? 'rtl' : 'ltr'}
                    className="truncate text-sm font-medium text-slate-900"
                  >
                    {getLocalizedCountryName(country, language)}
                  </span>
                  {language !== 'en' && (
                    <span className="text-xs text-slate-500">· {country.name}</span>
                  )}
                  {language !== 'ca' && country.translations?.ca && country.translations.ca !== country.name && (
                    <span className="text-xs text-slate-500">· {country.translations.ca}</span>
                  )}
                  {language !== 'he' && country.translations?.he && (
                    <span dir="rtl" className="text-xs text-slate-500">
                      · {country.translations.he}
                    </span>
                  )}
                  {country.featured && (
                    <span className="text-xs font-medium text-blue-700">· Featured</span>
                  )}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-slate-500">
                  <span className="font-mono">{country.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{country.continent}</span>
                  {country.difficulty !== undefined && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-mono font-semibold tabular-nums ${difficultyTextClass(country.difficulty)}`}
                      >
                        D{country.difficulty}/5
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {country.latitude.toFixed(1)}°, {country.longitude.toFixed(1)}°
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onPlayTarget(country.name)}
                className="min-h-[40px] rounded-lg border border-blue-200 bg-blue-50 px-3 text-xs font-semibold text-blue-700 transition-colors active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                Target
              </button>
            </div>
          ))
        )}
      </div>

      {/* Desktop table view */}
      <div className="hidden max-h-96 overflow-x-auto overflow-y-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 bg-slate-50 text-xs font-semibold text-slate-600">
            <tr className="border-b border-slate-200">
              <th className="px-6 py-3">
                {mode === 'catalonia-comarques'
                  ? 'Comarca'
                  : mode === 'catalonia' || mode === 'israel-municipalities'
                    ? 'Municipality'
                    : 'Nation'}
              </th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">
                {mode === 'catalonia-comarques'
                  ? 'Vegueria'
                  : mode === 'catalonia'
                    ? 'Comarca'
                    : mode === 'israel-municipalities'
                      ? 'District'
                      : 'Continent'}
              </th>
              <th className="px-4 py-3 text-center">Difficulty</th>
              <th className="px-4 py-3 text-right">Latitude</th>
              <th className="px-4 py-3 text-right">Longitude</th>
              <th className="px-6 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-sm text-slate-500">
                  No {mode === 'catalonia-comarques' ? 'comarques' : mode === 'catalonia' || mode === 'israel-municipalities' ? 'municipalities' : 'nations'} match &ldquo;{query}&rdquo;.
                </td>
              </tr>
            ) : (
              filtered.map((country) => (
                <tr key={country.code} className="hover:bg-slate-50">
                  <td className="px-6 py-3 font-medium text-slate-900">
                    <span dir={language === 'he' ? 'rtl' : 'ltr'}>
                      {getLocalizedCountryName(country, language)}
                    </span>
                    {language !== 'en' && (
                      <span className="ml-2 text-xs font-normal text-slate-500">
                        · {country.name}
                      </span>
                    )}
                    {language !== 'ca' && country.translations?.ca && country.translations.ca !== country.name && (
                      <span className="ml-2 text-xs font-normal text-slate-500">
                        · {country.translations.ca}
                      </span>
                    )}
                    {language !== 'he' && country.translations?.he && (
                      <span dir="rtl" className="ml-2 text-xs font-normal text-slate-500">
                        · {country.translations.he}
                      </span>
                    )}
                    {country.featured && (
                      <span className="ml-2 text-xs font-normal text-blue-700">
                        · Featured Nation
                      </span>
                    )}
                    {country.aliases && country.aliases.length > 0 && (
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        ({country.aliases.slice(0, 2).join(', ')})
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{country.code}</td>
                  <td className="px-4 py-3 text-slate-600">{country.continent}</td>
                  <td
                    className={`px-4 py-3 text-center font-mono text-xs font-semibold tabular-nums ${difficultyTextClass(country.difficulty)}`}
                  >
                    {country.difficulty !== undefined ? `${country.difficulty}/5` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-600">
                    {country.latitude.toFixed(4)}°
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-600">
                    {country.longitude.toFixed(4)}°
                  </td>
                  <td className="px-6 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onPlayTarget(country.name)}
                      className="rounded-md px-2.5 py-1 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50 whitespace-nowrap shrink-0"
                    >
                      Set as Target
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
