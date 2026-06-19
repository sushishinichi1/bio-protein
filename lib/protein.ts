export type AminoAcidCount = {
  aminoAcid: string;
  count: number;
};

export function countAminoAcids(protein: string): AminoAcidCount[] {
  const counts = new Map<string, number>();

  for (const aminoAcid of protein) {
    counts.set(aminoAcid, (counts.get(aminoAcid) ?? 0) + 1);
  }

  return Array.from(counts, ([aminoAcid, count]) => ({
    aminoAcid,
    count,
  })).sort((left, right) => right.count - left.count);
}
