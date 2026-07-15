"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MolecularStructureViewer } from "@/components/MolecularStructureViewer";
import { MotionCard } from "@/components/MotionCard";
import {
  PLDDT_BANDS,
  parsePaeData,
  parsePlddtFromPdb,
  type AlphaFoldEntry,
  type PaeData,
  type PlddtStats,
} from "@/lib/alphafold";

export function AlphaFoldPrediction({ accession }: { accession: string }) {
  const [prediction, setPrediction] = useState<AlphaFoldEntry | null>(null);
  const [pdbData, setPdbData] = useState("");
  const [plddtStats, setPlddtStats] = useState<PlddtStats | null>(null);
  const [paeData, setPaeData] = useState<PaeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [confidenceMessage, setConfidenceMessage] = useState("");
  const [paeMessage, setPaeMessage] = useState("");
  const [isViewerLarge, setIsViewerLarge] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function findPrediction() {
      setIsLoading(true);
      setError("");
      setConfidenceMessage("");
      setPaeData(null);
      setPaeMessage("");
      setPdbData("");
      setPlddtStats(null);
      setPrediction(null);
      setIsViewerLarge(false);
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

        if (candidate.pdbUrl) {
          try {
            const pdbResponse = await fetch(candidate.pdbUrl, { signal: controller.signal });
            if (!pdbResponse.ok) throw new Error(`PDB request failed: ${pdbResponse.status}`);
            const nextPdbData = await pdbResponse.text();
            if (controller.signal.aborted) return;
            const nextPlddtStats = parsePlddtFromPdb(nextPdbData);
            setPdbData(nextPdbData);
            setPlddtStats(nextPlddtStats);
            if (!nextPlddtStats) setConfidenceMessage("pLDDTをPDBファイルから読み取れませんでした。");
          } catch (caughtError) {
            if (caughtError instanceof DOMException && caughtError.name === "AbortError") return;
            setConfidenceMessage("pLDDT情報を取得できませんでした。構造表示は通常色で続行します。");
          }
        } else {
          setConfidenceMessage("pLDDT色分けに使うPDB形式ファイルがありません。");
        }

        if (candidate.paeDocUrl) {
          try {
            const paeResponse = await fetch(candidate.paeDocUrl, { signal: controller.signal });
            if (!paeResponse.ok) throw new Error(`PAE request failed: ${paeResponse.status}`);
            const parsedPaeData = parsePaeData(await paeResponse.json());
            if (controller.signal.aborted) return;
            if (parsedPaeData) {
              setPaeData(parsedPaeData);
            } else {
              setPaeMessage("PAE JSONの形式を読み取れませんでした。");
            }
          } catch (caughtError) {
            if (caughtError instanceof DOMException && caughtError.name === "AbortError") return;
            setPaeMessage("PAE JSONを取得できませんでした。");
          }
        } else {
          setPaeMessage("この予測構造ではPAE JSONのリンクが見つかりませんでした。");
        }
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
    <section className="rounded-2xl border border-sky-400/20 bg-neutral-900/70 p-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-300">AlphaFoldPrediction</p>
          <h2 className="mt-1 text-lg font-semibold text-white">AlphaFold予測構造</h2>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-neutral-400">
            UniProt IDに対応するAI予測構造と、pLDDT / PAE confidenceを確認します。
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            UniProt ID: <span className="font-mono text-sky-200">{accession}</span>
          </p>
        </div>
        <a
          className="rounded-md border border-sky-400/30 bg-sky-400/10 px-3 py-2 text-xs font-medium text-sky-100 transition hover:bg-sky-400/20"
          href={`https://alphafold.ebi.ac.uk/entry/${accession}`}
          rel="noreferrer"
          target="_blank"
        >
          AlphaFold DB
        </a>
      </div>

      <div className="mt-3 rounded-lg border border-sky-400/25 bg-sky-400/5 px-3 py-2 text-xs leading-5 text-sky-50">
        AlphaFold DBによるAI予測構造です。実験構造を見る場合は{" "}
        <Link className="font-medium text-emerald-300 underline decoration-emerald-400/40 underline-offset-2 transition hover:text-emerald-200" href="/structure">
          /structure
        </Link>
        も利用できます。
      </div>

      {isLoading ? <p className="mt-3 text-sm text-neutral-400">AlphaFold DBを確認中...</p> : null}
      {error ? <p className="mt-3 rounded-md border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-sm text-amber-100">{error}</p> : null}
      {prediction ? (
        <div className="mt-3 grid gap-3">
          <div className="grid gap-2 md:grid-cols-2">
            {prediction.pdbUrl ? <FileLink href={prediction.pdbUrl} label="PDB file" /> : null}
            {prediction.cifUrl ? <FileLink href={prediction.cifUrl} label="mmCIF file" /> : null}
            {prediction.paeDocUrl ? <FileLink href={prediction.paeDocUrl} label="PAE JSON" /> : null}
            {prediction.paeImageUrl ? <FileLink href={prediction.paeImageUrl} label="PAE image" /> : null}
          </div>

          {prediction.pdbUrl ? (
            <section className="rounded-lg border border-neutral-800 bg-neutral-950 p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-white">3D Viewer</h3>
                  <p className="mt-0.5 text-xs text-neutral-500">通常はコンパクト表示です。必要なときだけ大きくできます。</p>
                </div>
                <button
                  className="rounded-md border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-sky-400/60 hover:text-sky-100"
                  onClick={() => setIsViewerLarge((current) => !current)}
                  type="button"
                >
                  {isViewerLarge ? "小さく表示" : "大きく表示"}
                </button>
              </div>
              {pdbData ? (
                <MolecularStructureViewer
                  colorByPlddt
                  errorMessage="AlphaFold予測構造を3D表示できませんでした。構造ファイルのリンクから確認してください。"
                  label={`${prediction.entryId ?? accession} / pLDDT colored`}
                  size={isViewerLarge ? "large" : "compact"}
                  sourceData={pdbData}
                />
              ) : (
                <MolecularStructureViewer
                  errorMessage="AlphaFold予測構造を3D表示できませんでした。構造ファイルのリンクから確認してください。"
                  label={`${prediction.entryId ?? accession} / AlphaFold prediction`}
                  size={isViewerLarge ? "large" : "compact"}
                  sourceUrl={prediction.pdbUrl}
                />
              )}
              <p className="mt-2 text-xs text-neutral-500">マウスまたはタッチ操作で回転、拡大、縮小できます。</p>
            </section>
          ) : null}

          <PlddtPanel message={confidenceMessage} stats={plddtStats} />
          <PaePanel data={paeData} message={paeMessage} />
          <MotionCard paeData={paeData} plddtStats={plddtStats} />
        </div>
      ) : null}
    </section>
  );
}

function FileLink({ href, label }: { href: string; label: string }) {
  return (
    <div className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-xs">
      <p className="font-medium text-neutral-400">{label}</p>
      <a className="mt-1 block break-all font-mono text-sky-200 transition hover:text-sky-100" href={href} rel="noreferrer" target="_blank">
        {href}
      </a>
    </div>
  );
}

function PlddtPanel({ message, stats }: { message: string; stats: PlddtStats | null }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-950 p-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-white">pLDDT</h3>
          <p className="mt-1 text-sm leading-6 text-neutral-400">残基ごとの局所構造予測の信頼度です。</p>
        </div>
        {stats ? (
          <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            <Metric label="Avg" value={stats.average.toFixed(1)} />
            <Metric label="Min" value={stats.min.toFixed(1)} />
            <Metric label="Max" value={stats.max.toFixed(1)} />
            <Metric label="Residues" value={`${stats.count}`} />
          </div>
        ) : null}
      </div>

      {stats ? (
        <>
          <button
            className="mt-3 rounded-md border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-sky-400/60 hover:text-sky-100"
            onClick={() => setIsOpen((current) => !current)}
            type="button"
          >
            {isOpen ? "pLDDT説明を閉じる" : "pLDDT説明を表示"}
          </button>
          {isOpen ? (
            <div className="mt-3 grid gap-2 md:grid-cols-4">
              {PLDDT_BANDS.map((band) => (
                <div className="rounded-md border border-neutral-800 bg-neutral-900 p-3" key={band.key}>
                  <div className="flex items-center gap-2">
                    <span className={`h-3 w-3 rounded-full ${band.colorClass}`} />
                    <h4 className="text-sm font-semibold text-neutral-100">{band.label}</h4>
                  </div>
                  <p className="mt-1 font-mono text-xs text-neutral-400">{band.range}</p>
                  <p className="mt-2 text-xs leading-5 text-neutral-300">{band.description}</p>
                  <p className="mt-2 text-xs text-neutral-500">{stats.bands[band.key]} residues</p>
                </div>
              ))}
            </div>
          ) : null}
        </>
      ) : (
        <p className="mt-3 rounded-md border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-sm text-amber-100">
          {message || "pLDDT情報を確認中です。"}
        </p>
      )}
    </section>
  );
}

function PaePanel({ data, message }: { data: PaeData | null; message: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const summary = useMemo(() => (data ? summarizePae(data) : null), [data]);

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-950 p-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-white">PAE</h3>
          <p className="mt-1 text-sm leading-6 text-neutral-400">残基間やドメイン間の相対配置の不確かさを見る指標です。</p>
        </div>
        {summary ? (
          <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
            <Metric label="Avg PAE" value={`${summary.average.toFixed(1)} A`} />
            <Metric label="High ratio" value={`${(summary.highRatio * 100).toFixed(1)}%`} />
            <Metric label="High cells" value={`${summary.highCount}`} />
            <Metric label="Matrix" value={`${data?.matrix.length ?? 0}x${data?.matrix[0]?.length ?? 0}`} />
          </div>
        ) : null}
      </div>

      {data && summary ? (
        <>
          <button
            className="mt-3 rounded-md border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-violet-400/60 hover:text-violet-100"
            onClick={() => setIsOpen((current) => !current)}
            type="button"
          >
            {isOpen ? "PAEヒートマップを閉じる" : "PAEヒートマップを表示"}
          </button>
          {isOpen ? (
            <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_16rem]">
              <PaeHeatmap data={data} />
              <div className="rounded-md border border-neutral-800 bg-neutral-900 p-3 text-sm leading-6 text-neutral-300">
                <p>低い値ほど、2つの残基やドメインの相対位置を信頼しやすいことを示します。</p>
                <p className="mt-2 text-xs text-neutral-500">表示は大きな行列を学習用に縮約した簡易ヒートマップです。</p>
                <div className="mt-3 grid gap-2 text-xs">
                  <Metric label="Max PAE" value={data.maxPredictedAlignedError ? `${data.maxPredictedAlignedError.toFixed(2)} A` : "unknown"} />
                  <Metric label="Display" value="Downsampled average" />
                </div>
              </div>
            </div>
          ) : null}
        </>
      ) : (
        <p className="mt-3 rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-neutral-300">
          {message || "PAE JSONを確認中です。"}
        </p>
      )}
    </section>
  );
}

function PaeHeatmap({ data }: { data: PaeData }) {
  const cells = downsampleMatrix(data.matrix, 24);
  const maxValue = data.maxPredictedAlignedError ?? Math.max(...cells.values.map((cell) => cell.value), 1);

  return (
    <div className="overflow-hidden rounded-md border border-neutral-800 bg-neutral-900 p-3">
      <div className="grid aspect-square w-full gap-px" style={{ gridTemplateColumns: `repeat(${cells.size}, minmax(0, 1fr))` }}>
        {cells.values.map((cell) => (
          <span
            aria-label={`PAE ${cell.value.toFixed(1)} A`}
            className="min-h-2"
            key={`${cell.row}-${cell.column}`}
            style={{ backgroundColor: getPaeColor(cell.value, maxValue) }}
            title={`PAE ${cell.value.toFixed(1)} A`}
          />
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-neutral-500">
        <span>Low PAE</span>
        <span>High PAE</span>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-neutral-800 bg-neutral-950 px-3 py-2">
      <p className="text-neutral-500">{label}</p>
      <p className="mt-0.5 font-mono font-semibold text-neutral-100">{value}</p>
    </div>
  );
}

function summarizePae(data: PaeData) {
  const threshold = Math.min(data.maxPredictedAlignedError ?? 15, 15);
  let total = 0;
  let count = 0;
  let highCount = 0;

  for (const row of data.matrix) {
    for (const value of row) {
      if (!Number.isFinite(value)) continue;
      total += value;
      count += 1;
      if (value >= threshold) highCount += 1;
    }
  }

  return {
    average: count === 0 ? 0 : total / count,
    highCount,
    highRatio: count === 0 ? 0 : highCount / count,
  };
}

function downsampleMatrix(matrix: number[][], targetSize: number) {
  const size = Math.min(targetSize, matrix.length);
  const values: Array<{ column: number; row: number; value: number }> = [];

  for (let row = 0; row < size; row += 1) {
    const rowStart = Math.floor((row / size) * matrix.length);
    const rowEnd = Math.max(rowStart + 1, Math.floor(((row + 1) / size) * matrix.length));
    for (let column = 0; column < size; column += 1) {
      const columnStart = Math.floor((column / size) * (matrix[0]?.length ?? 0));
      const columnEnd = Math.max(columnStart + 1, Math.floor(((column + 1) / size) * (matrix[0]?.length ?? 0)));
      values.push({ column, row, value: averageMatrixBlock(matrix, rowStart, rowEnd, columnStart, columnEnd) });
    }
  }

  return { size, values };
}

function averageMatrixBlock(matrix: number[][], rowStart: number, rowEnd: number, columnStart: number, columnEnd: number) {
  let total = 0;
  let count = 0;
  for (let row = rowStart; row < rowEnd; row += 1) {
    for (let column = columnStart; column < columnEnd; column += 1) {
      const value = matrix[row]?.[column];
      if (typeof value === "number" && Number.isFinite(value)) {
        total += value;
        count += 1;
      }
    }
  }
  return count === 0 ? 0 : total / count;
}

function getPaeColor(value: number, maxValue: number) {
  const ratio = Math.max(0, Math.min(1, value / maxValue));
  const hue = 205 - ratio * 165;
  const lightness = 58 - ratio * 16;
  return `hsl(${hue} 78% ${lightness}%)`;
}
