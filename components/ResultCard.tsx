import { AminoAcidFrequency } from "@/components/AminoAcidFrequency";
import { AminoAcidInfo } from "@/components/AminoAcidInfo";
import { OrfInfo } from "@/components/OrfInfo";
import { ProteinView } from "@/components/ProteinView";
import { ReadingFrames } from "@/components/ReadingFrames";
import { SequenceBlock } from "@/components/SequenceBlock";
import type { DnaAnalysis } from "@/lib/dna";

type ResultCardProps = {
  result: DnaAnalysis;
};

export function ResultCard({ result }: ResultCardProps) {
  return (
    <article className="w-full min-w-0 rounded-lg border border-neutral-800 bg-neutral-900 p-3 shadow-2xl shadow-black/30 sm:p-4">
      {result.fastaTitle ? (
        <section className="mb-3 rounded-md border border-neutral-800 bg-neutral-950 px-2.5 py-1.5">
          <h2 className="text-xs text-neutral-400">FASTA名</h2>
          <p className="mt-0.5 break-words text-xs font-medium text-neutral-100 sm:text-sm">
            {result.fastaTitle}
          </p>
        </section>
      ) : null}

      {result.removedCount > 0 ? (
        <p className="mb-3 rounded-md border border-amber-400/30 bg-amber-400/10 px-2.5 py-1.5 text-xs text-amber-200 sm:text-sm">
          注意: DNA配列として扱えない文字を{result.removedCount}文字除きました。
        </p>
      ) : null}

      <div className="space-y-3">
        <SequenceBlock label="整形したDNA配列" value={result.formattedDna} />
        <SequenceBlock label="3塩基ごとの表示" value={result.codonView} />
        {result.remainder ? (
          <SequenceBlock label="余りの塩基" value={result.remainder} />
        ) : null}
        <SequenceBlock label="RNA" value={result.rna} />
        <SequenceBlock label="翻訳されたタンパク質" value={result.protein} highlight />
        <OrfInfo dna={result.dna} />
        <ReadingFrames dna={result.dna} />
        <AminoAcidFrequency entries={result.aminoAcidFrequency} />
        <AminoAcidInfo protein={result.protein} />
        <ProteinView entries={result.proteinView} />
      </div>
    </article>
  );
}
