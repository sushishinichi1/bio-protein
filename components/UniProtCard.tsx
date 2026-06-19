import type { UniProtEntry } from "@/lib/uniprot";

type UniProtCardProps = {
  entry: UniProtEntry;
};

export function UniProtCard({ entry }: UniProtCardProps) {
  return (
    <div className="grid gap-3">
      <article className="rounded-lg border border-neutral-800 bg-neutral-900 p-3 shadow-2xl shadow-black/30">
        <h2 className="mb-2 text-sm font-semibold text-neutral-100">UniProt情報</h2>
        <div className="rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2">
          <p className="font-mono text-lg font-semibold leading-6 text-emerald-100">
            {entry.accession}
          </p>
          <p className="mt-1 text-sm font-semibold leading-5 text-white">{entry.proteinName}</p>
        </div>
        <dl className="mt-2 grid gap-1.5 text-xs">
          <UniProtItem label="生物種" value={entry.organism} />
          <UniProtItem label="遺伝子名" value={entry.geneName} mono />
          <UniProtItem label="配列長" value={`${entry.sequenceLength} aa`} />
        </dl>
      </article>

      <article className="rounded-lg border border-neutral-800 bg-neutral-900 p-3 shadow-2xl shadow-black/30">
        <h2 className="mb-2 text-sm font-semibold text-neutral-100">機能</h2>
        <p className="max-h-44 overflow-auto rounded-md border border-neutral-800 bg-neutral-950 p-2 text-sm leading-5 text-neutral-200">
          {entry.functionText}
        </p>
      </article>

      <article className="rounded-lg border border-neutral-800 bg-neutral-900 p-3 shadow-2xl shadow-black/30">
        <h2 className="mb-2 text-sm font-semibold text-neutral-100">外部リンク</h2>
        <div className="flex flex-nowrap gap-1 overflow-x-auto">
          <ExternalLink
            href={`https://www.uniprot.org/uniprotkb/${entry.accession}/entry`}
            label="UniProt（配列・機能）"
          />
          <ExternalLink
            href={`https://alphafold.ebi.ac.uk/entry/${entry.accession}`}
            label="AlphaFold DB（AI予測構造）"
          />
          <ExternalLink
            href={`https://www.rcsb.org/search?query=${entry.accession}`}
            label="PDB Search（実験構造）"
          />
        </div>
      </article>
    </div>
  );
}

export function UniProtSequenceCard({ entry }: UniProtCardProps) {
  return (
    <article className="h-full rounded-lg border border-neutral-800 bg-neutral-900 p-3 shadow-2xl shadow-black/30">
      <h2 className="mb-2 text-sm font-semibold text-neutral-100">配列</h2>
      <p className="max-h-[480px] min-h-[420px] overflow-auto break-all rounded-md border border-neutral-800 bg-neutral-950 p-3 font-mono text-sm leading-6 text-emerald-100">
        {entry.sequence || "-"}
      </p>
    </article>
  );
}

function UniProtItem({ label, mono = false, value }: { label: string; mono?: boolean; value: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded border border-neutral-800 bg-neutral-950 px-2.5 py-1.5">
      <dt className="shrink-0 text-neutral-400">{label}:</dt>
      <dd
        className={`min-w-0 truncate font-semibold text-neutral-100 ${
          mono ? "font-mono text-emerald-100" : ""
        }`}
        title={value}
      >
        {value}
      </dd>
    </div>
  );
}

function ExternalLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      className="whitespace-nowrap rounded-md border border-emerald-400/30 bg-emerald-400/10 px-2 py-1 text-[11px] font-medium text-emerald-100 transition hover:border-emerald-300 hover:bg-emerald-400/20"
      href={href}
      rel="noreferrer"
      target="_blank"
    >
      {label}
    </a>
  );
}
