"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MolecularStructureViewer } from "@/components/MolecularStructureViewer";

type AlphaFoldEntry = {
  cifUrl?: string;
  entryId?: string;
  pdbUrl?: string;
};

export function AlphaFoldPrediction({ accession }: { accession: string }) {
  const [prediction, setPrediction] = useState<AlphaFoldEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function findPrediction() {
      setIsLoading(true);
      setError("");
      setPrediction(null);
      try {
        const response = await fetch(`https://alphafold.ebi.ac.uk/api/prediction/${encodeURIComponent(accession)}`, { signal: controller.signal });
        if (response.status === 404) {
          setError("このUniProt IDに対応するAlphaFold予測構造は見つかりませんでした。");
          return;
        }
        if (!response.ok) throw new Error(`AlphaFold DB request failed: ${response.status}`);
        const data = (await response.json()) as unknown;
        const entry = Array.isArray(data) ? data[0] : null;
        if (!entry || typeof entry !== "object") {
          setError("このUniProt IDに対応するAlphaFold予測構造は見つかりませんでした。");
          return;
        }
        const candidate = entry as AlphaFoldEntry;
        if (!candidate.pdbUrl && !candidate.cifUrl) {
          setError("AlphaFold予測構造のファイルURLを取得できませんでした。");
          return;
        }
        setPrediction(candidate);
      } catch (caughtError) {
        if (caughtError instanceof DOMException && caughtError.name === "AbortError") return;
        setError("AlphaFold DBの情報を取得できませんでした。時間をおいて再度お試しください。");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void findPrediction();
    return () => controller.abort();
  }, [accession]);

  return (
    <section className="rounded-2xl border border-sky-400/20 bg-neutral-900/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-300">AIによる予測構造</p><h2 className="mt-1 text-xl font-semibold text-white">AlphaFold予測構造</h2><p className="mt-1 max-w-3xl text-sm leading-6 text-neutral-400">UniProt IDに対応するAlphaFold DBのAI予測構造を表示します。これは実験で決定された構造ではなく、配列から予測された構造です。</p><p className="mt-1 text-xs text-neutral-500">検索中のUniProt ID：<span className="font-mono text-sky-200">{accession}</span></p></div>
        <a className="rounded-md border border-sky-400/30 bg-sky-400/10 px-3 py-2 text-xs font-medium text-sky-100 transition hover:bg-sky-400/20" href={`https://alphafold.ebi.ac.uk/entry/${accession}`} rel="noreferrer" target="_blank">AlphaFold DBで開く</a>
      </div>

      <div className="mt-4 rounded-lg border border-sky-400/25 bg-sky-400/5 px-3 py-3 text-sm leading-6 text-sky-50">
        <p className="font-medium">これは実験構造ではなく、AlphaFold DBによるAI予測構造です。</p>
        <p className="mt-1 text-neutral-300">PDB IDを指定して実験構造を見たい場合は、<Link className="font-medium text-emerald-300 underline decoration-emerald-400/40 underline-offset-2 transition hover:text-emerald-200" href="/structure">/structure ページ</Link>を使用してください。</p>
      </div>

      {isLoading ? <p className="mt-4 text-sm text-neutral-400">AlphaFold DBを確認中…</p> : null}
      {error ? <p className="mt-4 rounded-md border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-sm text-amber-100">{error}</p> : null}
      {prediction ? (
        <div className="mt-4 grid gap-3">
          <div className="grid gap-2">
            {prediction.pdbUrl ? <FileLink href={prediction.pdbUrl} label="PDB形式ファイル" /> : null}
            {prediction.cifUrl ? <FileLink href={prediction.cifUrl} label="mmCIF形式ファイル" /> : null}
          </div>
          {prediction.pdbUrl ? <MolecularStructureViewer errorMessage="AlphaFold予測構造を3D表示できませんでした。構造ファイルのリンクから確認してください。" label={`${prediction.entryId ?? accession}・AlphaFold予測構造`} sourceUrl={prediction.pdbUrl} /> : null}
          <p className="text-xs text-neutral-500">マウスまたはタッチ操作で回転、拡大・縮小できます。信頼度などの詳細はAlphaFold DBで確認してください。</p>
        </div>
      ) : null}
    </section>
  );
}

function FileLink({ href, label }: { href: string; label: string }) {
  return <div className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs"><p className="font-medium text-neutral-400">{label}</p><a className="mt-1 block break-all font-mono text-sky-200 transition hover:text-sky-100" href={href} rel="noreferrer" target="_blank">{href} ↗</a></div>;
}
