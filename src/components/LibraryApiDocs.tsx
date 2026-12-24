import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

const USAGE_SNIPPET = `import { CountryGuesser, countries } from 'country-guesser';

// 1. Initialize with optional targetCountry & optional maxGuessTries
const game = new CountryGuesser({
  mode: 'world',             // 'world' | 'catalonia' | 'catalonia-comarques' | 'israel-municipalities'
  difficulties: [1, 2],      // optional: omit, [], or [1,2,3,4,5] to use all entries
  targetCountry: 'Scotland', // omit for a random entry
  maxGuessTries: 6,          // omit for unlimited tries
  unit: 'km',                // 'km' or 'miles'
  language: 'ca',            // 'en' | 'ca' | 'he'
});

// 2. Subscribe to real-time library output events
game.on('guess', (event) => {
  console.log(event.result.distance, event.result.unit);
  console.log(event.result.relativePosition.description);
  console.log(\`\${event.result.proximityPercentage}% proximity\`);
});

game.on('win', (event) => {
  console.log(\`Won in \${event.totalTries} tries!\`, event.targetCountry.name);
});

game.on('lose', (event) => {
  console.log(\`Lost after \${event.maxGuessTries} tries. Target: \${event.targetCountry.name}\`);
});

// 3. Submit guesses (supports countries + Scotland, Wales, Catalonia, Euskal Herria)
game.guess('Catalonia');
game.guess('Euskal Herria');
game.guess('Scotland');`;

export function LibraryApiDocs() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(USAGE_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section
      id="library-api"
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 md:rounded-xl"
    >
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">
            Standalone NPM Library (<span className="font-mono">country-guesser</span>)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Located in <span className="font-mono">/country-guesser</span> with zero runtime
            dependencies, TypeScript declarations, and compiled ESM output ready for{' '}
            <span className="font-mono">npm publish</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.98] sm:min-h-[36px] sm:w-auto sm:rounded-lg whitespace-nowrap shrink-0"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-emerald-700">Copied Example</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Usage Snippet</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 sm:mt-5 lg:grid-cols-12 lg:gap-6">
        <div className="min-w-0 lg:col-span-7">
          <pre className="max-w-full overflow-x-auto rounded-xl bg-slate-900 p-3.5 font-mono text-[11px] leading-relaxed text-slate-100 sm:rounded-lg sm:p-4 sm:text-xs">
            {USAGE_SNIPPET}
          </pre>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Core Methods &amp; Events</h3>
            <dl className="mt-3 divide-y divide-slate-100 text-xs">
              <div className="py-2.5">
                <dt className="font-mono font-semibold text-slate-800">
                  guess(guessCountry: string)
                </dt>
                <dd className="mt-1 text-slate-600">
                  Computes great-circle distance, compass direction from guess to target, and
                  proximity percentage. Emits <span className="font-mono">&apos;guess&apos;</span> plus{' '}
                  <span className="font-mono">&apos;win&apos;</span> or{' '}
                  <span className="font-mono">&apos;lose&apos;</span>.
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="font-mono font-semibold text-slate-800">
                  setUnit(&apos;km&apos; | &apos;miles&apos;) / setLanguage(&apos;en&apos; | &apos;ca&apos; | &apos;he&apos;)
                </dt>
                <dd className="mt-1 text-slate-600">
                  Switches distance unit and output language (English, Catalan, or Hebrew) for
                  localized country names via <span className="font-mono">getCountryName</span> and
                  compass descriptions.
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="font-mono font-semibold text-slate-800">
                  on(event, listener) / once / off
                </dt>
                <dd className="mt-1 text-slate-600">
                  Framework-agnostic typed event subscription returning an unsubscribe callback.
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="font-mono font-semibold text-slate-800">
                  4 Exported JSON Datasets
                </dt>
                <dd className="mt-1 text-slate-600">
                  <span className="font-mono">countries.json</span> (204 nations, EN/CA/HE),{' '}
                  <span className="font-mono">catalonia-municipalities.json</span> (947 towns,{' '}
                  <span className="font-mono">~312 km</span>),{' '}
                  <span className="font-mono">catalonia-comarques.json</span> (43 comarques,{' '}
                  <span className="font-mono">~275 km</span>), and{' '}
                  <span className="font-mono">israel-municipalities.json</span> (84 cities &amp;
                  towns, EN/CA/HE, <span className="font-mono">~420 km</span>). Each entry includes
                  a <span className="font-mono">difficulty</span> rating from{' '}
                  <span className="font-mono">1</span> (easiest) to{' '}
                  <span className="font-mono">5</span> (hardest).
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
