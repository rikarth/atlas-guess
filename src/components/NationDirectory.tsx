import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Country } from '../../country-guesser/src/index.ts';

interface NationDirectoryProps {
  countries: Country[];
  onPlayTarget: (countryName: string) => void;
}

export function NationDirectory({ countries, onPlayTarget }: NationDirectoryProps) {
  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('All');

  const regions = useMemo(() => {
    const set = new Set(countries.map((c) => c.continent));
    return ['All', 'Featured', ...Array.from(set).sort()];
  }, [countries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries.filter((country) => {
      if (regionFilter === 'Featured' && !country.featured) return false;
      if (regionFilter !== 'All' && regionFilter !== 'Featured' && country.continent !== regionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        country.name.toLowerCase().includes(q) ||
        country.code.toLowerCase().includes(q) ||
        country.aliases?.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [countries, query, regionFilter]);

  return (
    <section id="nation-directory" className="rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Countries &amp; Nations Directory</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Bundled <span className="font-mono">countries.json</span> dataset ({countries.length}{' '}
            entries, featuring Scotland, Wales, Catalonia, and Euskal Herria)
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name, code, or alias..."
            aria-label="Filter nations directory"
            className="h-10 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-6 py-2.5">
        {regions.map((region) => (
          <button
            key={region}
            type="button"
            onClick={() => setRegionFilter(region)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              regionFilter === region
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {region}
          </button>
        ))}
      </div>

      <div className="max-h-96 overflow-x-auto overflow-y-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 bg-slate-50 text-xs font-semibold text-slate-600">
            <tr className="border-b border-slate-200">
              <th className="px-6 py-3">Nation</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Continent</th>
              <th className="px-4 py-3 text-right">Latitude</th>
              <th className="px-4 py-3 text-right">Longitude</th>
              <th className="px-6 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                  No nations match &ldquo;{query}&rdquo;.
                </td>
              </tr>
            ) : (
              filtered.map((country) => (
                <tr key={country.code} className="hover:bg-slate-50">
                  <td className="px-6 py-3 font-medium text-slate-900">
                    <span>{country.name}</span>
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
