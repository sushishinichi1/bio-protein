"use client";

import { FormEvent, useState } from "react";
import { UniProtCard, UniProtSequenceCard } from "@/components/UniProtCard";
import { fetchUniProtEntry, type UniProtEntry } from "@/lib/uniprot";

export function UniProtSearch() {
  const [accession, setAccession] = useState("P69905");
  const [entry, setEntry] = useState<UniProtEntry | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedAccession = accession.trim();

    if (!trimmedAccession) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const nextEntry = await fetchUniProtEntry(trimmedAccession);
      setEntry(nextEntry);
    } catch (caughtError) {
      setEntry(null);
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "UniProt情報を取得できませんでした",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-[0.9fr_1.1fr] gap-4">
      <div className="grid content-start gap-3">
        <form
          className="rounded-lg border border-neutral-800 bg-neutral-900/70 p-3 shadow-2xl shadow-black/30"
          onSubmit={handleSubmit}
        >
          <label className="sr-only" htmlFor="uniprot-id">
            UniProt accessionを入力
          </label>
          <div className="flex items-center gap-2">
            <input
              className="min-h-10 flex-1 rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2 font-mono text-sm text-emerald-100 outline-none transition placeholder:text-neutral-600 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
              id="uniprot-id"
              onChange={(event) => setAccession(event.target.value)}
              placeholder="P69905"
              spellCheck={false}
              value={accession}
            />
            <button
              className="shrink-0 rounded-md border border-emerald-400/40 bg-emerald-400/10 px-3 py-2 text-sm font-medium text-emerald-100 transition hover:border-emerald-300 hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isLoading || !accession.trim()}
              type="submit"
            >
              {isLoading ? "取得中..." : "UniProtを取得"}
            </button>
          </div>
          {error ? (
            <p className="mt-2 rounded-md border border-amber-400/30 bg-amber-400/10 px-2.5 py-1.5 text-xs text-amber-200">
              {error}
            </p>
          ) : null}
        </form>

        {entry ? <UniProtCard entry={entry} /> : <EmptyState />}
      </div>

      {entry ? <UniProtSequenceCard entry={entry} /> : <SequencePlaceholder />}
    </div>
  );
}

function EmptyState() {
  return (
    <article className="rounded-lg border border-neutral-800 bg-neutral-900 p-3 text-sm text-neutral-400 shadow-2xl shadow-black/30">
      P69905 などのUniProt IDを入力して検索してください。
    </article>
  );
}

function SequencePlaceholder() {
  return (
    <article className="h-full rounded-lg border border-neutral-800 bg-neutral-900 p-3 shadow-2xl shadow-black/30">
      <h2 className="mb-2 text-sm font-semibold text-neutral-100">配列</h2>
      <div className="flex min-h-[420px] items-center justify-center rounded-md border border-neutral-800 bg-neutral-950 p-3 text-sm text-neutral-500">
        検索後にタンパク質配列を表示します。
      </div>
    </article>
  );
}
