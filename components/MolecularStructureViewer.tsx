"use client";

import { useEffect, useRef, useState } from "react";
import type { GLViewer } from "3dmol";

type ViewerSize = "compact" | "default" | "large";

type BaseProps = {
  colorByPlddt?: boolean;
  errorMessage: string;
  format?: "pdb" | "cif";
  label: string;
  onLoadingChange?: (isLoading: boolean) => void;
  size?: ViewerSize;
};

type Props = BaseProps &
  (
    | { sourceData: string; sourceUrl?: never }
    | { sourceData?: never; sourceUrl: string }
  );

const SIZE_CLASSES: Record<ViewerSize, string> = {
  compact: "h-[380px] min-h-[320px]",
  default: "h-[500px] min-h-[360px]",
  large: "h-[620px] min-h-[420px]",
};

export function MolecularStructureViewer({
  colorByPlddt = false,
  errorMessage,
  format = "pdb",
  label,
  onLoadingChange,
  size = "default",
  sourceData,
  sourceUrl,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<GLViewer | null>(null);
  const requestIdRef = useRef(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const requestId = ++requestIdRef.current;
    const container = containerRef.current;

    async function load() {
      setIsLoading(true);
      onLoadingChange?.(true);
      setError("");
      try {
        const { createViewer } = await import("3dmol");
        let structureData = sourceData;
        if (structureData === undefined) {
          if (!sourceUrl) throw new Error("Structure source was not provided");
          const response = await fetch(sourceUrl);
          if (!response.ok) throw new Error(`Structure request failed: ${response.status}`);
          structureData = await response.text();
        }
        if (!structureData.trim()) throw new Error("Structure response was empty");
        if (cancelled || requestId !== requestIdRef.current || !container) return;

        const viewer = viewerRef.current ?? createViewer(container, { backgroundColor: "#0a0a0a" });
        viewerRef.current = viewer;
        viewer.clear();
        viewer.addModel(structureData, format);
        viewer.setStyle(
          {},
          colorByPlddt && format === "pdb"
            ? {
                cartoon: {
                  colorscheme: {
                    colors: ["#ff7d45", "#ffdb13", "#65cbf3", "#0053d6"],
                    gradient: "linear",
                    max: 100,
                    min: 50,
                    prop: "b",
                  },
                },
              }
            : { cartoon: { color: "spectrum" } },
        );
        viewer.zoomTo();
        viewer.render();
      } catch {
        if (!cancelled && requestId === requestIdRef.current) setError(errorMessage);
      } finally {
        if (!cancelled && requestId === requestIdRef.current) {
          setIsLoading(false);
          onLoadingChange?.(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
      requestIdRef.current += 1;
    };
  }, [colorByPlddt, errorMessage, format, onLoadingChange, sourceData, sourceUrl]);

  useEffect(() => {
    const viewer = viewerRef.current as (GLViewer & { resize?: () => void }) | null;
    viewer?.resize?.();
    viewer?.render();
  }, [size]);

  useEffect(
    () => () => {
      viewerRef.current?.clear();
      viewerRef.current = null;
      containerRef.current?.replaceChildren();
    },
    [],
  );

  return (
    <div className={`relative overflow-hidden rounded-md border border-neutral-800 bg-neutral-950 ${SIZE_CLASSES[size]}`}>
      <div className="absolute inset-0" ref={containerRef} />
      {isLoading ? (
        <p className="pointer-events-none absolute inset-0 grid place-items-center bg-neutral-950/50 text-sm text-neutral-400">
          構造データを読み込み中...
        </p>
      ) : null}
      {error ? (
        <p className="pointer-events-none absolute inset-x-3 bottom-3 rounded-md border border-red-400/25 bg-neutral-950/90 px-3 py-2 text-xs text-red-200 sm:text-sm">
          {error}
        </p>
      ) : null}
      {!error ? <p className="pointer-events-none absolute left-3 top-3 rounded bg-neutral-950/80 px-2 py-1 text-xs text-neutral-300">{label}</p> : null}
    </div>
  );
}
