"use client";

import { useState } from "react";
import type { DnaAnalysis } from "@/lib/dna";
import { SAMPLE_SEQUENCES } from "@/lib/sampleSequences";

const SUPPORTED_BASES = ["A", "T", "G", "C"];

type DnaInputCardProps = {
  input: string;
  result: DnaAnalysis;
  onInputChange: (input: string) => void;
};

export function DnaInputCard({ input, result, onInputChange }: DnaInputCardProps) {
  const [selectedSampleId, setSelectedSampleId] = useState(SAMPLE_SEQUENCES[0].id);
  const selectedSample =
    SAMPLE_SEQUENCES.find((sample) => sample.id === selectedSampleId) ?? SAMPLE_SEQUENCES[0];

  return (
    <section className="w-full min-w-0 rounded-lg border border-neutral-800 bg-neutral-900/70 p-3 shadow-2xl shadow-black/30 lg:self-start">
      <div className="mb-2 flex flex-col gap-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <label className="text-xs font-medium text-neutral-300 sm:text-sm" htmlFor="dna-input">
            DNA / FASTA 入力
          </label>
          <button
            className="rounded-md border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1.5 text-xs font-medium text-emerald-100 transition hover:border-emerald-300 hover:bg-emerald-400/20 sm:text-sm"
            type="button"
            onClick={() => onInputChange(selectedSample.sequence)}
          >
            Use Sample
          </button>
        </div>

        <div className="rounded-md border border-neutral-800 bg-neutral-950 p-2">
          <label className="sr-only" htmlFor="sample-sequence">
            Sample sequence preset
          </label>
          <select
            className="w-full rounded border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-xs font-medium text-neutral-100 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
            id="sample-sequence"
            onChange={(event) => setSelectedSampleId(event.target.value)}
            value={selectedSampleId}
          >
            {SAMPLE_SEQUENCES.map((sample) => (
              <option key={sample.id} value={sample.id}>
                {sample.name}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs leading-5 text-neutral-400">{selectedSample.description}</p>
        </div>
      </div>

      <textarea
        className="min-h-[180px] w-full resize-none rounded-md border border-neutral-800 bg-neutral-950 p-3 font-mono text-sm leading-5 text-emerald-100 outline-none transition placeholder:text-neutral-600 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 sm:min-h-[200px] lg:h-[220px]"
        id="dna-input"
        spellCheck={false}
        value={input}
        onChange={(event) => onInputChange(event.target.value)}
        aria-label="DNAまたはFASTA形式の配列入力"
        placeholder={`DNA配列またはFASTA形式の配列を貼り付けてください。
例:
>sample_gene
ATGGCCATTGTA
ATGGGCCGCTGA
AAGGGTGCCCGATAG`}
      />

      <section className="mt-3 rounded-md border border-neutral-800 bg-neutral-950 p-3">
        <h2 className="text-xs font-medium text-neutral-200 sm:text-sm">DNA情報</h2>
        <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 text-xs sm:text-sm">
          <DnaInfoItem label="配列長" value={`${result.length} bp`} />
          <DnaInfoItem label="GC含量" value={`${result.gcContent}%`} />
          <DnaInfoItem label="コドン数" value={result.codonCount} />
          <DnaInfoItem label="余り" value={result.remainderBases} />
        </dl>
      </section>

      <section className="mt-3">
        <h2 className="text-xs font-medium text-neutral-300 sm:text-sm">対応している塩基</h2>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {SUPPORTED_BASES.map((base) => (
            <span
              className="rounded-md border border-neutral-700 bg-neutral-950 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-100 sm:text-sm"
              key={base}
            >
              {base}
            </span>
          ))}
        </div>
      </section>
    </section>
  );
}

function DnaInfoItem({ label, value }: { label: string; value: number | string }) {
  return (
    <div>
      <dt className="text-neutral-400">{label}</dt>
      <dd className="mt-0.5 font-mono text-base font-semibold text-white">{value}</dd>
    </div>
  );
}
