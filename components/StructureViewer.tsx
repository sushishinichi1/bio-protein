"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import type { GLViewer } from "3dmol";

const INITIAL_PDB_ID = "1CRN";
const PDB_EXAMPLES = [
  { id: "1CRN", name: "Crambin" },
  { id: "4HHB", name: "Hemoglobin" },
  { id: "6VSB", name: "SARS-CoV-2 Spike protein" },
] as const;
const ALPHAFOLD_EXAMPLES = [
  { id: "P69905", name: "ヘモグロビンα" },
  { id: "P01308", name: "インスリン" },
  { id: "P0DTC2", name: "SARS-CoV-2 Spike protein" },
] as const;

export function StructureViewer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<GLViewer | null>(null);
  const requestIdRef = useRef(0);
  const [pdbId, setPdbId] = useState(INITIAL_PDB_ID);
  const [loadedPdbId, setLoadedPdbId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStructure = useCallback(async (rawPdbId: string) => {
    const normalizedPdbId = rawPdbId.trim().toUpperCase();
    if (!/^[A-Z0-9]{4}$/.test(normalizedPdbId)) {
      setError("4文字のPDB IDを入力してください。");
      return;
    }
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch(`https://files.rcsb.org/download/${normalizedPdbId}.pdb`);
      if (!response.ok) throw new Error(`PDB request failed: ${response.status}`);
      const pdbData = await response.text();
      if (!pdbData.trim()) throw new Error("PDB response was empty");
      const viewer = viewerRef.current;
      if (!viewer || requestId !== requestIdRef.current) return;
      viewer.clear();
      viewer.addModel(pdbData, "pdb");
      viewer.setStyle({}, { cartoon: { color: "spectrum" } });
      viewer.zoomTo();
      viewer.render();
      setLoadedPdbId(normalizedPdbId);
    } catch {
      if (requestId === requestIdRef.current) setError("構造を読み込めませんでした。PDB IDを確認してください。");
    } finally {
      if (requestId === requestIdRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    async function initializeViewer() {
      try {
        const { createViewer } = await import("3dmol");
        if (cancelled || !container) return;
        viewerRef.current = createViewer(container, { backgroundColor: "#0a0a0a" });
        await loadStructure(INITIAL_PDB_ID);
      } catch {
        if (!cancelled) {
          setError("3D Viewerを初期化できませんでした。下の外部リンクから構造を確認できます。");
          setIsLoading(false);
        }
      }
    }
    void initializeViewer();
    return () => {
      cancelled = true;
      requestIdRef.current += 1;
      viewerRef.current?.clear();
      viewerRef.current = null;
      container?.replaceChildren();
    };
  }, [loadStructure]);

  function selectPdbExample(nextId: string) {
    setPdbId(nextId);
    void loadStructure(nextId);
  }

  return (
    <div className="grid gap-4">
      <section className="grid gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 md:grid-cols-2">
        <div>
          <h2 className="font-semibold text-emerald-300">タンパク質の構造とは？</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-300">タンパク質は、アミノ酸配列が折りたたまれて立体構造を作ります。UniProtはタンパク質の配列や機能情報、AlphaFold DBはAIによる予測構造、PDBは実験で決定された構造を調べるためのデータベースです。</p>
        </div>
        <div>
          <h2 className="font-semibold text-emerald-300">角度や向きを変えて見る理由</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-300">3D構造では、タンパク質を回転させたり、角度を変えたりして見ることで、表面の形、折りたたまれ方、溝やポケットの位置を確認できます。これは薬が結合しそうな場所や、タンパク質が他の分子と接触する部分を理解する手がかりになります。</p>
        </div>
      </section>

      <section className="rounded-lg border border-neutral-800 bg-neutral-900 p-3 shadow-2xl shadow-black/30 sm:p-4">
        <form className="flex flex-col gap-2 sm:flex-row sm:items-end" onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void loadStructure(pdbId); }}>
          <label className="min-w-0 flex-1 text-xs font-medium text-neutral-300 sm:text-sm">PDB ID<input autoCapitalize="characters" className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 font-mono text-sm uppercase text-emerald-100 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20" maxLength={4} onChange={(event) => setPdbId(event.target.value)} placeholder="1CRN" spellCheck={false} value={pdbId} /></label>
          <button className="shrink-0 rounded-md border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-400/20 disabled:opacity-60" disabled={isLoading} type="submit">{isLoading ? "Loading..." : "Load Structure"}</button>
        </form>

        <div className="mt-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">PDB ID examples — クリックすると表示</h2>
          <div className="mt-2 flex flex-wrap gap-2">{PDB_EXAMPLES.map((example) => <button key={example.id} className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-left text-xs transition hover:border-emerald-400/60" disabled={isLoading} onClick={() => selectPdbExample(example.id)} type="button"><span className="font-mono font-semibold text-emerald-300">{example.id}</span><span className="ml-2 text-neutral-400">{example.name}</span></button>)}</div>
        </div>

        <div className="relative mt-4 h-[500px] min-h-[360px] overflow-hidden rounded-md border border-neutral-800 bg-neutral-950">
          <div className="absolute inset-0" ref={containerRef} />
          {isLoading ? <p className="pointer-events-none absolute inset-0 grid place-items-center bg-neutral-950/50 text-sm text-neutral-400">構造を読み込み中...</p> : null}
          {error ? <p className="pointer-events-none absolute inset-x-3 bottom-3 rounded-md border border-red-400/25 bg-neutral-950/90 px-3 py-2 text-xs text-red-200 sm:text-sm">{error}</p> : null}
          {loadedPdbId && !error ? <p className="pointer-events-none absolute left-3 top-3 rounded bg-neutral-950/80 px-2 py-1 font-mono text-xs text-neutral-300">{loadedPdbId}</p> : null}
        </div>
        <p className="mt-2 text-xs text-neutral-500">マウスまたはタッチ操作で回転、拡大・縮小できます。</p>
      </section>

      <section className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4">
        <h2 className="font-semibold text-white">UniProt / AlphaFold examples</h2>
        <p className="mt-1 text-sm text-neutral-400">予測構造はAlphaFold DBで開きます。表示できない場合も、外部データベースで構造を確認できます。</p>
        <div className="mt-3 flex flex-wrap gap-2">{ALPHAFOLD_EXAMPLES.map((example) => <a key={example.id} className="rounded-md border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-xs transition hover:border-emerald-300 hover:bg-emerald-400/20" href={`https://alphafold.ebi.ac.uk/entry/${example.id}`} rel="noreferrer" target="_blank"><span className="font-mono font-semibold text-emerald-200">{example.id}</span><span className="ml-2 text-neutral-300">{example.name}</span></a>)}</div>
        <a className="mt-3 inline-block text-xs font-medium text-emerald-300 hover:text-emerald-200" href="https://www.rcsb.org/search" rel="noreferrer" target="_blank">PDB Searchを開く →</a>
      </section>
    </div>
  );
}
