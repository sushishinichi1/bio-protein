import { StructureViewer } from "@/components/StructureViewer";

export default function StructurePage() {
  return (
    <main className="bg-neutral-950 px-3 py-6 text-neutral-100 sm:px-5 lg:px-6">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
            Protein structure
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-white">
            タンパク質構造ビューア
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            PDB IDや構造ファイルを読み込み、タンパク質の立体構造を3Dで観察できます。PDBは実験構造、AlphaFold DBはAI予測構造を見るためのデータベースです。
          </p>
        </div>
        <StructureViewer />
      </div>
    </main>
  );
}
