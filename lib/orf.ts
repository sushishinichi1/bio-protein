import { CODON_TABLE } from "@/lib/codonTable";

const STOP_CODONS = new Set(["TAA", "TAG", "TGA"]);

export type OrfAnalysis = {
  atgCandidateCount: number;
  hasStart: boolean;
  hasStop: boolean;
  orfCodonCount: number;
  orfCodons: string[];
  orfDna: string;
  orfLengthBp: number;
  orfProtein: string;
  startCodon: string;
  startPosition: number | null;
  stopCodon: string;
  stopPosition: number | null;
};

export function analyzeOrf(dna: string): OrfAnalysis {
  const codons = dna.slice(0, Math.floor(dna.length / 3) * 3).match(/.{3}/g) ?? [];
  const atgCandidateCount = dna.match(/ATG/g)?.length ?? 0;
  const startIndex = codons.findIndex((codon) => codon === "ATG");

  if (startIndex === -1) {
    return {
      atgCandidateCount,
      hasStart: false,
      hasStop: false,
      orfCodonCount: 0,
      orfCodons: [],
      orfDna: "",
      orfLengthBp: 0,
      orfProtein: "",
      startCodon: "",
      startPosition: null,
      stopCodon: "",
      stopPosition: null,
    };
  }

  const stopIndex = codons.findIndex(
    (codon, index) => index > startIndex && STOP_CODONS.has(codon),
  );
  const endIndex = stopIndex === -1 ? codons.length - 1 : stopIndex;
  const orfCodons = codons.slice(startIndex, endIndex + 1);
  const orfProtein = orfCodons.map((codon) => CODON_TABLE[codon] ?? "").join("");

  return {
    atgCandidateCount,
    hasStart: true,
    hasStop: stopIndex !== -1,
    orfCodonCount: orfCodons.length,
    orfCodons,
    orfDna: orfCodons.join(""),
    orfLengthBp: orfCodons.length * 3,
    orfProtein,
    startCodon: codons[startIndex],
    startPosition: startIndex + 1,
    stopCodon: stopIndex === -1 ? "" : codons[stopIndex],
    stopPosition: stopIndex === -1 ? null : stopIndex + 1,
  };
}
