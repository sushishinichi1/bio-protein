import type { ProteinEntry } from "@/lib/dna";

type ProteinViewProps = {
  entries: ProteinEntry[];
};

export function ProteinView({ entries }: ProteinViewProps) {
  return (
    <section>
      <h2 className="mb-1.5 text-xs font-medium text-neutral-300 sm:text-sm">
        コドンとアミノ酸の対応
      </h2>
      {entries.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 rounded-md border border-emerald-400/30 bg-emerald-400/10 p-2">
          {entries.map((entry, index) => (
            <div
              className="flex items-center gap-1.5 whitespace-nowrap rounded border border-emerald-300/20 bg-neutral-950/80 px-2 py-1 text-xs sm:text-sm"
              key={`${entry.codon}-${index}`}
            >
              <span className="font-mono font-semibold text-neutral-100">{entry.codon}</span>
              <span className="text-neutral-500">→</span>
              <span className="font-mono font-semibold text-emerald-100">
                {entry.aminoAcid}
              </span>
              {entry.aminoAcid === "*" ? (
                <span className="rounded bg-neutral-800 px-1.5 py-0.5 text-[11px] text-neutral-300">
                  終止
                </span>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <p className="min-h-10 rounded-md border border-emerald-400/30 bg-emerald-400/10 p-2.5 text-xs leading-5 text-emerald-100 sm:text-sm">
          有効な配列がありません
        </p>
      )}
    </section>
  );
}
