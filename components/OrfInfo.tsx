import { analyzeOrf } from "@/lib/orf";

type OrfInfoProps = {
  dna: string;
};

export function OrfInfo({ dna }: OrfInfoProps) {
  const orf = analyzeOrf(dna);
  const startText = orf.hasStart
    ? `${orf.startCodon} / ${orf.startPosition}番目`
    : "開始コドンなし";
  const stopText = orf.hasStop
    ? `${orf.stopCodon} / ${orf.stopPosition}番目`
    : "終止コドンなし";
  const atgCandidateText = `${orf.atgCandidateCount}個${
    orf.hasStart ? " / 使用開始: 1番目" : ""
  }`;

  return (
    <section>
      <h2 className="mb-1.5 text-xs font-medium text-neutral-300 sm:text-sm">ORF情報</h2>
      <div className="rounded-md border border-sky-400/25 bg-sky-400/10 p-2">
        <dl className="grid gap-1.5 text-xs sm:grid-cols-2 sm:text-sm">
          <OrfItem label="開始" value={startText} />
          <OrfItem label="終止" value={stopText} />
          <OrfItem label="ATG候補" value={atgCandidateText} />
          <OrfItem
            label="ORF長"
            value={`${orf.orfLengthBp} bp / ${orf.orfCodonCount} codons`}
          />
          <OrfItem label="ORF翻訳" value={orf.orfProtein || "-"} mono />
        </dl>
      </div>
    </section>
  );
}

function OrfItem({ label, mono = false, value }: { label: string; mono?: boolean; value: string }) {
  return (
    <div className="flex min-w-0 items-center gap-1.5 rounded border border-sky-300/15 bg-neutral-950/80 px-2 py-1">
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
