import { splitCodons, translateDna } from "@/lib/dna";

export type ReadingFrame = {
  codons: string[];
  frame: 1 | 2 | 3;
  offset: 0 | 1 | 2;
  protein: string;
  remainder: string;
};

export function getReadingFrames(dna: string): ReadingFrame[] {
  return ([0, 1, 2] as const).map((offset) => {
    const frameDna = dna.slice(offset);
    const codons = splitCodons(frameDna);
    const translatedLength = codons.length * 3;

    return {
      codons,
      frame: (offset + 1) as 1 | 2 | 3,
      offset,
      protein: translateDna(frameDna),
      remainder: frameDna.slice(translatedLength),
    };
  });
}
