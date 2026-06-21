import Link from "next/link";
import { StructureViewer } from "@/components/StructureViewer";

export default function StructurePage() {
  return (
    <main className="min-h-screen bg-neutral-950 px-3 py-3 text-neutral-100 sm:px-5 sm:py-5 lg:px-6">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-3">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <h1 className="text-xl font-semibold text-white sm:text-2xl">
              3D Structure Viewer
            </h1>
            <span className="text-xs font-medium text-neutral-500">v12 Experimental</span>
          </div>
          <nav className="flex items-center gap-3 text-xs font-medium sm:text-sm">
            <Link className="text-emerald-300 transition hover:text-emerald-200" href="/">
              Bio Protein Cardへ戻る
            </Link>
            <Link
              className="text-emerald-300 transition hover:text-emerald-200"
              href="/uniprot"
            >
              UniProt Search
            </Link>
          </nav>
        </header>

        <StructureViewer />
      </div>
    </main>
  );
}
