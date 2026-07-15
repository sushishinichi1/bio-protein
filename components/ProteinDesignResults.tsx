import type { ProteinDesignSequence } from "@/lib/proteinDesign";

type ProteinDesignResultsProps = {
  results: ProteinDesignSequence[];
};

export function ProteinDesignResults({ results }: ProteinDesignResultsProps) {
  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/70 p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300">Generated sequences</p>
          <h2 className="mt-1 text-lg font-semibold text-white">Generated sequences</h2>
        </div>
        <p className="font-mono text-xs text-neutral-500">{results.length} sequences</p>
      </div>

      {results.length === 0 ? (
        <p className="mt-4 rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-400">
          Mock sequences will appear here after the job completes.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.12em] text-neutral-500">
              <tr className="border-b border-neutral-800">
                <th className="py-2 pr-3 font-semibold">Rank</th>
                <th className="px-3 py-2 font-semibold">Design ID</th>
                <th className="px-3 py-2 font-semibold">Score</th>
                <th className="px-3 py-2 font-semibold">Sequence identity</th>
                <th className="py-2 pl-3 font-semibold">Sequence</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result, index) => (
                <tr className="border-b border-neutral-800/80 last:border-0" key={result.id}>
                  <td className="py-3 pr-3 font-mono text-neutral-400">{index + 1}</td>
                  <td className="px-3 py-3 font-mono text-emerald-200">{result.id}</td>
                  <td className="px-3 py-3 font-mono text-neutral-200">{result.score.toFixed(2)}</td>
                  <td className="px-3 py-3 font-mono text-neutral-200">{(result.sequenceIdentity * 100).toFixed(1)}%</td>
                  <td className="py-3 pl-3">
                    <code className="block max-w-[34rem] break-all rounded-md border border-neutral-800 bg-neutral-950 px-2 py-1 font-mono text-xs leading-5 text-sky-100">
                      {result.sequence}
                    </code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
