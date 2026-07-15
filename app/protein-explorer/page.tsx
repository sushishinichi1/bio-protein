import type { Metadata } from "next";
import { UniProtSearch } from "@/components/UniProtSearch";

export const metadata: Metadata = {
  title: "Protein Explorer | Bio Protein Card",
  description: "UniProt, AlphaFold, pLDDT, PAE, Motion, Binder, and known PDB structures.",
};

type ProteinExplorerPageProps = {
  searchParams: Promise<{ accession?: string | string[] }>;
};

export default async function ProteinExplorerPage({ searchParams }: ProteinExplorerPageProps) {
  const params = await searchParams;
  const accessionParam = Array.isArray(params.accession) ? params.accession[0] : params.accession;
  const initialAccession = accessionParam?.trim() || "P69905";

  return (
    <main className="bg-neutral-950 px-3 py-5 text-neutral-100 sm:px-5 lg:px-6">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-400">Protein Explorer</p>
          <h1 className="mt-1 text-2xl font-semibold text-white">UniProt / AlphaFold / PDB 深掘り</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-neutral-400">
            UniProt accessionを起点に、AlphaFoldPrediction、pLDDT、PAE、Motion Card、Binder Card、既知PDB構造3D表示をまとめて探索します。
          </p>
        </div>
        <UniProtSearch initialAccession={initialAccession} mode="explorer" />
      </div>
    </main>
  );
}
