import type { ProteinEntry } from "@/lib/dna";

type ProteinViewProps = {
  entries: ProteinEntry[];
};

export function ProteinView({ entries }: ProteinViewProps) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-medium text-neutral-300">Protein View</h2>
      {entries.length > 0 ? (
        <ol className="flex flex-wrap gap-2 rounded-md border border-emerald-400/30 bg-emerald-400/10 p-3">
          {entries.map((entry, index) => (
            <li
              className="min-w-14 rounded border border-emerald-300/20 bg-neutral-950/80 px-2 py-2 text-center"
              key={`${entry.codon}-${index}`}
            >
              <p className="font-mono text-lg font-semibold leading-5 text-emerald-100">
                {entry.aminoAcid}
              </p>
              <p className="mt-1 font-mono text-xs leading-4 text-neutral-400">{entry.codon}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="min-h-12 rounded-md border border-emerald-400/30 bg-emerald-400/10 p-3 font-mono text-sm leading-6 text-emerald-100">
          No valid sequence
        </p>
      )}
    </section>
  );
}
