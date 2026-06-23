"use client";

import { FormEvent, useState } from "react";
import { AlphaFoldPrediction } from "@/components/AlphaFoldPrediction";
import { UniProtCard, UniProtSequenceCard } from "@/components/UniProtCard";
import { fetchUniProtEntry, type UniProtEntry } from "@/lib/uniprot";

const EXAMPLES = [
  { accession: "P69905", name: "ヒト ヘモグロビンα" },
  { accession: "P68871", name: "ヒト ヘモグロビンβ" },
  { accession: "P01308", name: "ヒト インスリン" },
  { accession: "P04637", name: "p53 がん抑制タンパク質" },
  { accession: "P0DTC2", name: "SARS-CoV-2 スパイクタンパク質" },
  { accession: "Q9BYF1", name: "ACE2受容体" },
] as const;

export function UniProtSearch() {
  const [accession, setAccession] = useState("P69905");
  const [entry, setEntry] = useState<UniProtEntry | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function search(rawAccession: string) {
    const trimmedAccession = rawAccession.trim();
    if (!trimmedAccession) return;
    setIsLoading(true);
    setError("");
    try {
      setEntry(await fetchUniProtEntry(trimmedAccession));
    } catch (caughtError) {
      setEntry(null);
      setError(caughtError instanceof Error ? caughtError.message : "UniProt情報を取得できませんでした。");
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void search(accession);
  }

  function selectExample(nextAccession: string) {
    setAccession(nextAccession);
    void search(nextAccession);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="grid content-start gap-3">
        <section className="rounded-lg border border-neutral-800 bg-neutral-900/70 p-4 shadow-2xl shadow-black/30">
          <p className="text-sm leading-6 text-neutral-300">
            UniProt accessionは、タンパク質につけられた管理番号です。図書館の本にISBNがあるように、UniProt / ユニプロットではタンパク質ごとに <span className="font-mono text-emerald-300">P69905</span> のような番号があります。
          </p>
          <form className="mt-4" onSubmit={handleSubmit}>
            <label className="text-xs font-medium text-neutral-300" htmlFor="uniprot-id">UniProt accession</label>
            <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
              <input className="min-h-10 flex-1 rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2 font-mono text-sm uppercase text-emerald-100 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20" id="uniprot-id" onChange={(event) => setAccession(event.target.value)} placeholder="P69905" spellCheck={false} value={accession} />
              <button className="shrink-0 rounded-md border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-100 transition hover:border-emerald-300 hover:bg-emerald-400/20 disabled:opacity-50" disabled={isLoading || !accession.trim()} type="submit">{isLoading ? "検索中..." : "UniProtを検索"}</button>
            </div>
          </form>
          <div className="mt-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">入力例</h2>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {EXAMPLES.map((example) => (
                <button key={example.accession} className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-left transition hover:border-emerald-400/60 hover:bg-emerald-400/5 disabled:opacity-50" disabled={isLoading} onClick={() => selectExample(example.accession)} type="button">
                  <span className="block font-mono text-xs font-semibold text-emerald-300">{example.accession}</span>
                  <span className="mt-0.5 block text-xs text-neutral-400">{example.name}</span>
                </button>
              ))}
            </div>
          </div>
          {error ? <p className="mt-3 rounded-md border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">{error}</p> : null}
        </section>
        {entry ? <UniProtCard entry={entry} /> : <article className="rounded-lg border border-neutral-800 bg-neutral-900 p-3 text-sm text-neutral-400">入力例を選ぶか、UniProt accessionを入力して検索してください。</article>}
      </div>
      {entry ? <UniProtSequenceCard entry={entry} /> : <article className="h-full rounded-lg border border-neutral-800 bg-neutral-900 p-3"><h2 className="mb-2 text-sm font-semibold text-neutral-100">タンパク質配列</h2><div className="flex min-h-[420px] items-center justify-center rounded-md border border-neutral-800 bg-neutral-950 p-3 text-center text-sm text-neutral-500">検索すると、ここにアミノ酸配列が表示されます。</div></article>}
      {entry ? <div className="lg:col-span-2"><AlphaFoldPrediction accession={entry.accession} /></div> : null}
    </div>
  );
}
