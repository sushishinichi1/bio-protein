"use client";

import { useState } from "react";
import type { UniProtEntry } from "@/lib/uniprot";

type Props = { entry: UniProtEntry };

const PREVIEW_LENGTH = 180;

export function UniProtCard({ entry }: Props) {
  return (
    <div className="grid gap-2">
      <article className="rounded-lg border border-neutral-800 bg-neutral-900 p-3">
        <h2 className="mb-2 text-sm font-semibold text-neutral-100">UniProt基本情報</h2>
        <div className="rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2">
          <p className="font-mono text-lg font-semibold text-emerald-100">{entry.accession}</p>
          <p className="mt-1 text-sm font-semibold text-white">{entry.proteinName}</p>
        </div>
        <dl className="mt-2 grid gap-1.5 text-xs">
          <Item label="生物種" value={entry.organism} />
          <Item label="遺伝子名" value={entry.geneName} mono />
          <Item label="配列長" value={`${entry.sequenceLength} aa`} />
        </dl>
      </article>
      <article className="rounded-lg border border-neutral-800 bg-neutral-900 p-3">
        <h2 className="mb-2 text-sm font-semibold text-neutral-100">
          {entry.functionLanguage === "ja" ? "機能" : "機能説明（英語）"}
        </h2>
        <p className="max-h-36 overflow-auto rounded-md border border-neutral-800 bg-neutral-950 p-2 text-sm leading-5 text-neutral-200">
          {entry.functionText}
        </p>
      </article>
      <ExternalLinks entry={entry} />
    </div>
  );
}

export function UniProtSequenceCard({ entry }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);
  const sequence = entry.sequence || "-";
  const isLong = sequence.length > PREVIEW_LENGTH;
  const visibleSequence = isExpanded || !isLong ? sequence : `${sequence.slice(0, PREVIEW_LENGTH)}...`;

  async function copyFasta() {
    if (!navigator.clipboard) return;
    const header = `>${entry.accession} ${entry.proteinName}`.trim();
    await navigator.clipboard.writeText(`${header}\n${entry.sequence || ""}`);
  }

  return (
    <article className="h-full rounded-lg border border-neutral-800 bg-neutral-900 p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-neutral-100">配列</h2>
          <p className="mt-0.5 text-xs text-neutral-500">{entry.sequenceLength} aa</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="rounded-md border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1.5 text-xs font-medium text-emerald-100 transition hover:bg-emerald-400/20 disabled:opacity-50"
            disabled={!entry.sequence}
            onClick={copyFasta}
            type="button"
          >
            FASTAとしてコピー
          </button>
          {isLong ? (
            <button
              className="rounded-md border border-neutral-700 bg-neutral-950 px-2.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-emerald-400/60 hover:text-emerald-100"
              onClick={() => setIsExpanded((current) => !current)}
              type="button"
            >
              {isExpanded ? "閉じる" : "全文を表示"}
            </button>
          ) : null}
        </div>
      </div>
      <p className="max-h-40 overflow-auto break-all rounded-md border border-neutral-800 bg-neutral-950 p-3 font-mono text-sm leading-6 text-emerald-100">
        {visibleSequence}
      </p>
    </article>
  );
}

export function ExternalLinks({ entry }: Props) {
  return (
    <article className="rounded-lg border border-neutral-800 bg-neutral-900 p-3">
      <h2 className="mb-2 text-sm font-semibold text-neutral-100">外部リンク</h2>
      <div className="flex flex-wrap gap-2">
        <ExternalLink href={`https://www.uniprot.org/uniprotkb/${entry.accession}/entry`} label="UniProt" />
        <ExternalLink href={`https://alphafold.ebi.ac.uk/entry/${entry.accession}`} label="AlphaFold DB" />
        <ExternalLink href={`https://www.rcsb.org/search?query=${entry.accession}`} label="PDB Search" />
      </div>
    </article>
  );
}

function Item({ label, mono = false, value }: { label: string; mono?: boolean; value: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded border border-neutral-800 bg-neutral-950 px-2.5 py-1.5">
      <dt className="shrink-0 text-neutral-400">{label}:</dt>
      <dd className={`min-w-0 truncate font-semibold text-neutral-100 ${mono ? "font-mono text-emerald-100" : ""}`} title={value}>
        {value}
      </dd>
    </div>
  );
}

function ExternalLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      className="rounded-md border border-emerald-400/30 bg-emerald-400/10 px-2 py-1 text-[11px] font-medium text-emerald-100 transition hover:bg-emerald-400/20"
      href={href}
      rel="noreferrer"
      target="_blank"
    >
      {label}
    </a>
  );
}
