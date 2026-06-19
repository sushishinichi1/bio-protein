"use client";

import { DnaInputCard } from "../components/DnaInputCard";
import { ResultCard } from "../components/ResultCard";
import { analyzeDna } from "../lib/dna";
import { useMemo, useState } from "react";

const INITIAL_DNA = "ATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG";

export default function Home() {
  const [input, setInput] = useState(INITIAL_DNA);
  const result = useMemo(() => analyzeDna(input), [input]);

  return (
    <main className="min-h-screen bg-neutral-950 px-4 py-6 text-neutral-100 sm:px-6 sm:py-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="space-y-2">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-emerald-300">
            Bio Protein Card v0.2
          </p>
          <h1 className="text-3xl font-semibold text-white sm:text-5xl">
            DNA to Protein
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-neutral-400 sm:text-base">
            Paste a DNA or FASTA sequence to clean it, transcribe it to RNA, and translate full codons into a protein sequence.
          </p>
        </header>

        <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(340px,0.85fr)]">
          <DnaInputCard input={input} onInputChange={setInput} />
          <ResultCard result={result} />
        </section>
      </div>
    </main>
  );
}
