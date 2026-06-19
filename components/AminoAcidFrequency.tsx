import type { AminoAcidCount } from "@/lib/protein";

type AminoAcidFrequencyProps = {
  entries: AminoAcidCount[];
};

export function AminoAcidFrequency({ entries }: AminoAcidFrequencyProps) {
  return (
    <section>
      <h2 className="mb-1.5 text-xs font-medium text-neutral-300 sm:text-sm">アミノ酸頻度</h2>
      {entries.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 rounded-md border border-neutral-800 bg-neutral-950 p-2">
          {entries.map((entry) => (
            <div
              className="flex items-center gap-1.5 whitespace-nowrap rounded border border-neutral-800 bg-neutral-900 px-2 py-1"
              key={entry.aminoAcid}
            >
              <span className="font-mono text-xs font-semibold text-emerald-100 sm:text-sm">
                {entry.aminoAcid}
              </span>
              <span className="text-xs text-neutral-300">{entry.count}個</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="min-h-10 rounded-md border border-neutral-800 bg-neutral-950 p-2.5 text-xs leading-5 text-neutral-200 sm:text-sm">
          アミノ酸がありません
        </p>
      )}
    </section>
  );
}
