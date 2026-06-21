"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import type { GLViewer } from "3dmol";

const INITIAL_PDB_ID = "1HHO";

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
      setError("構造を読み込めませんでした");
      return;
    }

    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch(
        `https://files.rcsb.org/download/${normalizedPdbId}.pdb`,
      );

      if (!response.ok) {
        throw new Error(`PDB request failed: ${response.status}`);
      }

      const pdbData = await response.text();

      if (!pdbData.trim()) {
        throw new Error("PDB response was empty");
      }

      const viewer = viewerRef.current;

      if (!viewer || requestId !== requestIdRef.current) {
        return;
      }

      viewer.clear();
      viewer.addModel(pdbData, "pdb");
      viewer.setStyle({}, { cartoon: { color: "spectrum" } });
      viewer.zoomTo();
      viewer.render();
      setLoadedPdbId(normalizedPdbId);
    } catch {
      if (requestId === requestIdRef.current) {
        setError("構造を読み込めませんでした");
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;

    async function initializeViewer() {
      try {
        const { createViewer } = await import("3dmol");

        if (cancelled || !container) {
          return;
        }

        viewerRef.current = createViewer(container, {
          backgroundColor: "#0a0a0a",
        });
        await loadStructure(INITIAL_PDB_ID);
      } catch {
        if (!cancelled) {
          setError("構造を読み込めませんでした");
          setIsLoading(false);
        }
      }
    }

    initializeViewer();

    return () => {
      cancelled = true;
      requestIdRef.current += 1;
      viewerRef.current?.clear();
      viewerRef.current = null;
      container?.replaceChildren();
    };
  }, [loadStructure]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    loadStructure(pdbId);
  }

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900 p-3 shadow-2xl shadow-black/30 sm:p-4">
      <form className="flex items-end gap-2" onSubmit={handleSubmit}>
        <label className="min-w-0 flex-1 text-xs font-medium text-neutral-300 sm:text-sm">
          PDB ID
          <input
            autoCapitalize="characters"
            className="mt-1 w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 font-mono text-sm uppercase text-emerald-100 outline-none transition placeholder:text-neutral-600 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
            maxLength={4}
            onChange={(event) => setPdbId(event.target.value)}
            placeholder="1HHO"
            spellCheck={false}
            value={pdbId}
          />
        </label>
        <button
          className="shrink-0 rounded-md border border-emerald-400/40 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-100 transition hover:border-emerald-300 hover:bg-emerald-400/20 disabled:cursor-wait disabled:opacity-60 sm:text-sm"
          disabled={isLoading}
          type="submit"
        >
          {isLoading ? "Loading..." : "Load Structure"}
        </button>
      </form>

      <div className="relative mt-3 h-[500px] min-h-[360px] overflow-hidden rounded-md border border-neutral-800 bg-neutral-950">
        <div className="absolute inset-0" ref={containerRef} />
        {isLoading ? (
          <p className="pointer-events-none absolute inset-0 grid place-items-center bg-neutral-950/50 text-sm text-neutral-400">
            構造を読み込み中...
          </p>
        ) : null}
        {error ? (
          <p className="pointer-events-none absolute inset-x-3 bottom-3 rounded-md border border-red-400/25 bg-neutral-950/90 px-3 py-2 text-xs text-red-200 sm:text-sm">
            {error}
          </p>
        ) : null}
        {loadedPdbId && !error ? (
          <p className="pointer-events-none absolute left-3 top-3 rounded bg-neutral-950/80 px-2 py-1 font-mono text-xs text-neutral-300">
            {loadedPdbId}
          </p>
        ) : null}
      </div>
    </section>
  );
}
