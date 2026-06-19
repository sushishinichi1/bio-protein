import { CODON_TABLE } from "@/lib/codonTable";

export type ProteinEntry = {
  aminoAcid: string;
  codon: string;
};

export type DnaAnalysis = {
  codonCount: number;
  codonView: string;
  codons: string[];
  dna: string;
  formattedDna: string;
  gcContent: string;
  length: number;
  protein: string;
  proteinView: ProteinEntry[];
  remainder: string;
  remainderBases: number;
  removedCount: number;
  rna: string;
};

export function formatSequence(sequence: string) {
  return sequence.match(/.{1,12}/g)?.join(" ") ?? "";
}

export function splitCodons(dna: string) {
  return dna.slice(0, Math.floor(dna.length / 3) * 3).match(/.{3}/g) ?? [];
}

export function getRemainderBases(dna: string) {
  return dna.length % 3;
}

export function translateDna(dna: string) {
  let protein = "";

  for (let index = 0; index + 2 < dna.length; index += 3) {
    protein += CODON_TABLE[dna.slice(index, index + 3)] ?? "";
  }

  return protein;
}

export function analyzeDna(input: string): DnaAnalysis {
  const compact = input.toUpperCase().replace(/\s/g, "");
  const dna = compact.replace(/[^ATGC]/g, "");
  const codons = splitCodons(dna);
  const remainderBases = getRemainderBases(dna);
  const removedCount = compact.length - dna.length;
  const gcCount = (dna.match(/[GC]/g) ?? []).length;
  const gcContent = dna.length === 0 ? "0.0" : ((gcCount / dna.length) * 100).toFixed(1);

  return {
    codonCount: Math.floor(dna.length / 3),
    codonView: codons.join(" "),
    codons,
    dna,
    formattedDna: formatSequence(dna),
    gcContent,
    length: dna.length,
    protein: translateDna(dna),
    proteinView: codons.map((codon) => ({
      aminoAcid: CODON_TABLE[codon] ?? "",
      codon,
    })),
    remainder: remainderBases === 0 ? "" : dna.slice(-remainderBases),
    remainderBases,
    removedCount,
    rna: dna.replace(/T/g, "U"),
  };
}
