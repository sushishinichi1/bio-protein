import { AMINO_ACIDS, UNKNOWN_AMINO_ACID } from "@/lib/aminoAcids";

type AminoAcidInfoProps = {
  protein: string;
};

export function AminoAcidInfo({ protein }: AminoAcidInfoProps) {
  const aminoAcids = Array.from(new Set(protein.split("").filter(Boolean)));

  return (
    <section>
      <h2 className="mb-1.5 text-xs font-medium text-neutral-300 sm:text-sm">アミノ酸の種類</h2>
      {aminoAcids.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 rounded-md border border-neutral-800 bg-neutral-950 p-2">
          {aminoAcids.map((aminoAcid) => {
            const info = AMINO_ACIDS[aminoAcid] ?? UNKNOWN_AMINO_ACID;

            return (
              <div
                className="flex items-center gap-1.5 whitespace-nowrap rounded border border-neutral-800 bg-neutral-900 px-2 py-1 text-xs sm:text-sm"
                key={aminoAcid}
                title={info.name}
              >
                <span className="font-mono font-semibold text-emerald-100">{aminoAcid}</span>
                <span className="text-neutral-200">{info.jaName}</span>
                <span className="text-neutral-500">/</span>
                <span className="text-neutral-300">{info.property}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="min-h-10 rounded-md border border-neutral-800 bg-neutral-950 p-2.5 text-xs leading-5 text-neutral-200 sm:text-sm">
          アミノ酸がありません
        </p>
      )}
    </section>
  );
}
