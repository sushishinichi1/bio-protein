"use client";

import { useMemo, useState } from "react";
import { DnaInputCard } from "../components/DnaInputCard";
import { ResultCard } from "../components/ResultCard";
import { analyzeDna } from "../lib/dna";

const INITIAL_DNA = "ATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG";

export default function Home() {
  const [input, setInput] = useState(INITIAL_DNA);
  const result = useMemo(() => analyzeDna(input), [input]);

  return (
    <main className="min-h-screen bg-neutral-950 px-3 py-3 text-neutral-100 sm:px-5 sm:py-5">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3">
        <header>
          <h1 className="text-xl font-semibold text-white sm:text-2xl">
            Bio Protein Card v0.3.6
          </h1>
        </header>

        <section className="grid gap-3 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-4">
          <DnaInputCard input={input} result={result} onInputChange={setInput} />
          <ResultCard result={result} />
        </section>
      </div>
    </main>
  );
}
