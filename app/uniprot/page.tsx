import Link from "next/link";
import { UniProtSearch } from "@/components/UniProtSearch";

export default function UniProtPage() {
  return (
    <main className="bg-neutral-950 px-3 py-6 text-neutral-100 sm:px-5 lg:px-6">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">UniProt basics</p>
          <h1 className="mt-1 text-2xl font-semibold text-white">UniProt / タンパク質基本情報</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-neutral-400">
            accessionから基本情報、配列、外部リンクを軽く確認する入口です。構造予測や既知PDB構造まで掘る場合はProtein Explorerへ進んでください。
          </p>
          <Link
            className="mt-3 inline-flex rounded-md border border-sky-400/30 bg-sky-400/10 px-3 py-2 text-sm font-semibold text-sky-100 transition hover:bg-sky-400/20"
            href="/protein-explorer"
          >
            Protein Explorerを開く
          </Link>
        </div>
        <UniProtSearch mode="basic" />
      </div>
    </main>
  );
}
