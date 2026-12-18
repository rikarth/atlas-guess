import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

const USAGE_SNIPPET = `import { CountryGuesser, countries } from 'country-guesser';

// 1. Initialize with optional targetCountry & optional maxGuessTries
const game = new CountryGuesser({
  targetCountry: 'Scotland', // omit for a random country/nation
  maxGuessTries: 6,          // omit for unlimited tries
  unit: 'km',                // 'km' or 'miles'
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
    <section id="library-api" className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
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
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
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

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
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
                  proximity percentage. Emits <span className="font-mono">'guess'</span> plus{' '}
                  <span className="font-mono">'win'</span> or{' '}
                  <span className="font-mono">'lose'</span>.
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="font-mono font-semibold text-slate-800">
                  setUnit(&apos;km&apos; | &apos;miles&apos;)
                </dt>
                <dd className="mt-1 text-slate-600">
                  Switches distance calculation output unit between kilometers and statute miles.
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
                  countries.json
                </dt>
                <dd className="mt-1 text-slate-600">
                  Exported dataset containing all UN states plus Scotland, Wales, Catalonia, and
                  Euskal Herria with local aliases.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
