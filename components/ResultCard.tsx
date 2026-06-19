import { ProteinView } from "@/components/ProteinView";
import { SequenceBlock } from "@/components/SequenceBlock";
import type { DnaAnalysis } from "@/lib/dna";

type ResultCardProps = {
  result: DnaAnalysis;
};

export function ResultCard({ result }: ResultCardProps) {
  return (
    <article className="rounded-lg border border-neutral-800 bg-neutral-900 p-4 shadow-2xl shadow-black/30 sm:p-5">
      <div className="mb-5 flex flex-col gap-3 border-b border-neutral-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-neutral-400">Length</p>
          <p className="text-3xl font-semibold text-white">{result.length} bp</p>
        </div>
        <div className="sm:text-right">
          <p className="text-sm text-neutral-400">GC Content</p>
          <p className="text-3xl font-semibold text-emerald-300">{result.gcContent}%</p>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3">
        <StatBlock label="Codon Count" value={result.codonCount} />
        <StatBlock label="Remainder Bases" value={result.remainderBases} />
      </div>

      {result.fastaTitle ? (
        <section className="mb-4 rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2">
          <h2 className="text-sm text-neutral-400">FASTA Title</h2>
          <p className="mt-1 break-words text-sm font-medium text-neutral-100">
            {result.fastaTitle}
          </p>
        </section>
      ) : null}

      {result.removedCount > 0 ? (
        <p className="mb-4 rounded-md border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-sm text-amber-200">
          Warning: removed {result.removedCount} non-DNA character
          {result.removedCount === 1 ? "" : "s"}.
        </p>
      ) : null}

      <div className="space-y-4">
        <SequenceBlock label="Formatted DNA" value={result.formattedDna} />
        <SequenceBlock label="Codon View" value={result.codonView} />
        {result.remainder ? (
          <SequenceBlock label="Remainder" value={result.remainder} />
        ) : null}
        <SequenceBlock label="RNA" value={result.rna} />
        <SequenceBlock label="Protein" value={result.protein} highlight />
        <ProteinView entries={result.proteinView} />
      </div>
    </article>
  );
}

function StatBlock({ label, value }: { label: string; value: number }) {
  return (
    <section className="rounded-md border border-neutral-800 bg-neutral-950 px-3 py-3">
      <h2 className="text-sm text-neutral-400">{label}</h2>
      <p className="mt-1 text-2xl font-semibold text-white">{value}</p>
    </section>
  );
}
