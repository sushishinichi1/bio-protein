import Link from "next/link";
import { UniProtSearch } from "@/components/UniProtSearch";

export default function UniProtPage() {
  return (
    <main className="bg-neutral-950 px-3 py-6 text-neutral-100 sm:px-5 lg:px-6">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
            タンパク質データベース
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-white">
            UniProt / ユニプロット検索
          </h1>
          <p className="mt-2 text-sm text-neutral-400">
            実在するタンパク質の名前、機能、配列をaccession番号から調べます。
          </p>
          <Link
            className="mt-3 inline-flex text-sm font-semibold text-emerald-300 transition hover:text-emerald-200"
            href="/prediction"
          >
            次世代構造予測モデルを見る →
          </Link>
        </div>
        <UniProtSearch />
      </div>
    </main>
  );
}
