"use client";

import { useState } from "react";
import {
  summarizePaeMotion,
  summarizePlddtMotion,
  type MotionLevel,
  type PaeData,
  type PlddtStats,
} from "@/lib/alphafold";

type MotionCardProps = {
  paeData: PaeData | null;
  plddtStats: PlddtStats | null;
};

const LEVEL_STYLES: Record<MotionLevel, string> = {
  high: "border-amber-400/30 bg-amber-400/10 text-amber-100",
  low: "border-emerald-400/30 bg-emerald-400/10 text-emerald-100",
  medium: "border-sky-400/30 bg-sky-400/10 text-sky-100",
  unknown: "border-neutral-700 bg-neutral-900 text-neutral-300",
};

const LEVEL_LABELS: Record<MotionLevel, string> = {
  high: "Flexible signal: high",
  low: "Stable signal",
  medium: "Flexible signal: medium",
  unknown: "Pending",
};

export function MotionCard({ paeData, plddtStats }: MotionCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const plddtSummary = plddtStats ? summarizePlddtMotion(plddtStats) : null;
  const paeSummary = paeData ? summarizePaeMotion(paeData) : null;
  const overallLevel = getOverallLevel(plddtSummary?.level, paeSummary?.level);

  return (
    <section className="rounded-lg border border-fuchsia-400/20 bg-neutral-950 p-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-fuchsia-300">Motion Card</p>
          <h3 className="mt-1 text-base font-semibold text-white">動きやすそうな領域の手がかり</h3>
          <p className="mt-1 text-sm leading-6 text-neutral-400">pLDDTとPAEから柔らかそうな領域を短く要約します。</p>
        </div>
        <span className={`rounded-md border px-3 py-2 text-xs font-semibold ${LEVEL_STYLES[overallLevel]}`}>
          {LEVEL_LABELS[overallLevel]}
        </span>
      </div>

      <div className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
        <Metric label="pLDDT < 70" value={plddtSummary ? `${plddtSummary.lowConfidenceCount}` : "-"} />
        <Metric label="Low pLDDT ratio" value={plddtSummary ? formatPercent(plddtSummary.lowConfidenceRatio) : "-"} />
        <Metric label="High PAE ratio" value={paeSummary ? formatPercent(paeSummary.highPaeRatio) : "-"} />
      </div>

      <div className="mt-3 grid gap-2 text-sm leading-6 text-neutral-300">
        <p>{plddtSummary?.summary ?? "pLDDTによる局所構造の要約は未取得です。"}</p>
        <p>{paeSummary?.summary ?? "PAEによるドメイン配置の要約は未取得です。"}</p>
      </div>

      <button
        className="mt-3 rounded-md border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-fuchsia-400/60 hover:text-fuchsia-100"
        onClick={() => setIsOpen((current) => !current)}
        type="button"
      >
        {isOpen ? "Motion詳細を閉じる" : "Motion詳細を表示"}
      </button>

      {isOpen ? (
        <div className="mt-3 grid gap-3 lg:grid-cols-3">
          <Panel title="Low pLDDT regions">
            {plddtSummary ? (
              <>
                <div className="grid gap-2 text-xs">
                  <Metric label="pLDDT < 70" value={`${plddtSummary.lowConfidenceCount} residues`} />
                  <Metric label="pLDDT < 50" value={`${plddtSummary.veryLowConfidenceCount} residues`} />
                  <Metric label="Low-confidence ratio" value={formatPercent(plddtSummary.lowConfidenceRatio)} />
                </div>
                <p className="mt-3 text-sm leading-6 text-neutral-300">
                  低いpLDDTの領域は、柔らかいループや構造が定まりにくい領域の候補になります。
                </p>
              </>
            ) : (
              <EmptyText>pLDDT情報を取得できた場合に表示します。</EmptyText>
            )}
          </Panel>

          <Panel title="PAE uncertainty">
            {paeSummary ? (
              <>
                <div className="grid gap-2 text-xs">
                  <Metric label="Average PAE" value={`${paeSummary.averagePae.toFixed(1)} A`} />
                  <Metric label="High PAE cells" value={`${paeSummary.highPaeCellCount} / ${paeSummary.totalCellCount}`} />
                  <Metric label="High PAE ratio" value={formatPercent(paeSummary.highPaeRatio)} />
                </div>
                <p className="mt-3 text-sm leading-6 text-neutral-300">
                  PAEが高い組み合わせは、相対配置が不確かなドメインや複数状態の手がかりになります。
                </p>
              </>
            ) : (
              <EmptyText>PAE JSONを取得できた場合に表示します。</EmptyText>
            )}
          </Panel>

          <Panel title="Caution">
            <p className="rounded-md border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-xs leading-5 text-amber-100">
              これはAlphaFold confidenceから見た学習用の推定であり、実験的な運動解析ではありません。
            </p>
          </Panel>
        </div>
      ) : null}
    </section>
  );
}

function Panel({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <article className="rounded-md border border-neutral-800 bg-neutral-900 p-3">
      <h4 className="text-sm font-semibold text-neutral-100">{title}</h4>
      <div className="mt-3">{children}</div>
    </article>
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

function EmptyText({ children }: { children: React.ReactNode }) {
  return <p className="rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-400">{children}</p>;
}

function formatPercent(ratio: number) {
  return `${(ratio * 100).toFixed(1)}%`;
}

function getOverallLevel(plddtLevel?: MotionLevel, paeLevel?: MotionLevel): MotionLevel {
  if (plddtLevel === "high" || paeLevel === "high") return "high";
  if (plddtLevel === "medium" || paeLevel === "medium") return "medium";
  if (plddtLevel === "low" || paeLevel === "low") return "low";
  return "unknown";
}
