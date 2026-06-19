"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DnaInputCard } from "../components/DnaInputCard";
import { ResultCard } from "../components/ResultCard";
import { analyzeDna } from "../lib/dna";

const INITIAL_DNA = "ATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG";

export default function Home() {
  const [input, setInput] = useState(INITIAL_DNA);
  const result = useMemo(() => analyzeDna(input), [input]);

  return (
    <main className="min-h-screen bg-neutral-950 px-3 py-3 text-neutral-100 sm:px-5 sm:py-5 lg:px-6">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3">
        <header className="flex items-center justify-between gap-3">
          <h1 className="text-xl font-semibold text-white sm:text-2xl">
            Bio Protein Card v11
          </h1>
          <Link
            className="shrink-0 text-xs font-medium text-emerald-300 transition hover:text-emerald-200 sm:text-sm"
            href="/uniprot"
          >
            UniProt Search
          </Link>
        </header>

        <section className="grid w-full min-w-0 gap-3 lg:grid-cols-2 lg:items-start lg:gap-6">
          <DnaInputCard input={input} result={result} onInputChange={setInput} />
          <ResultCard result={result} />
        </section>
      </div>
    </main>
  );
}
