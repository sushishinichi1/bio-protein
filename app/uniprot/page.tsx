import Link from "next/link";
import { UniProtSearch } from "@/components/UniProtSearch";

export default function UniProtPage() {
  return (
    <main className="min-h-screen bg-neutral-950 px-4 py-4 text-neutral-100">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3">
        <header className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold text-white">UniProt Search v8</h1>
          <nav className="flex items-center gap-3 text-sm font-medium">
            <Link className="text-emerald-300 transition hover:text-emerald-200" href="/">
              ← Bio Protein Cardへ戻る
            </Link>
            <Link
              className="text-emerald-300 transition hover:text-emerald-200"
              href="/structure"
            >
              Structure Viewer
            </Link>
          </nav>
        </header>

        <UniProtSearch />
      </div>
    </main>
  );
}
