import { CODON_TABLE } from "@/lib/codonTable";

export type ReadingFrame = {
  codonCount: number;
  codons: string[];
  frame: 1 | 2 | 3;
  protein: string;
  remainderBases: number;
  startOffset: number;
};

export function getReadingFrames(dna: string): ReadingFrame[] {
  return [0, 1, 2].map((startOffset) => {
    const frameDna = dna.slice(startOffset);
    const translatedLength = Math.floor(frameDna.length / 3) * 3;
    const translatedDna = frameDna.slice(0, translatedLength);
    const codons = translatedDna.match(/.{3}/g) ?? [];

    return {
      codonCount: codons.length,
      codons,
      frame: (startOffset + 1) as 1 | 2 | 3,
      protein: codons.map((codon) => CODON_TABLE[codon] ?? "").join(""),
      remainderBases: frameDna.length - translatedLength,
      startOffset,
    };
  });
}
