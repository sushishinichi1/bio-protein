import Link from "next/link";
import { UniProtSearch } from "@/components/UniProtSearch";

export default function UniProtPage() {
  return (
    <main className="min-h-screen bg-neutral-950 px-4 py-4 text-neutral-100">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3">
        <header className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold text-white">UniProt Search v6.1</h1>
          <Link
            className="text-sm font-medium text-emerald-300 transition hover:text-emerald-200"
            href="/"
          >
            ← Bio Protein Cardへ戻る
          </Link>
        </header>

        <UniProtSearch />
      </div>
    </main>
  );
}
