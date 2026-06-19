import { CODON_TABLE } from "@/lib/codonTable";
import { countAminoAcids, type AminoAcidCount } from "@/lib/protein";

export type ProteinEntry = {
  aminoAcid: string;
  codon: string;
};

export type DnaAnalysis = {
  aminoAcidFrequency: AminoAcidCount[];
  codonCount: number;
  codonView: string;
  codons: string[];
  dna: string;
  fastaTitle: string;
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

export type ParsedFastaInput = {
  sequence: string;
  title: string;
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

export function parseFastaInput(input: string): ParsedFastaInput {
  const lines = input.split(/\r?\n/);
  let title = "";
  const sequenceLines: string[] = [];

  for (const line of lines) {
    const trimmedLine = line.trim();

    if (trimmedLine.startsWith(">")) {
      if (!title) {
        title = trimmedLine.slice(1).trim();
      }

      continue;
    }

    sequenceLines.push(trimmedLine);
  }

  return {
    sequence: title ? sequenceLines.join("") : input,
    title,
  };
}

export function analyzeDna(input: string): DnaAnalysis {
  const parsedInput = parseFastaInput(input);
  const compact = parsedInput.sequence.toUpperCase().replace(/\s/g, "");
  const dna = compact.replace(/[^ATGC]/g, "");
  const codons = splitCodons(dna);
  const remainderBases = getRemainderBases(dna);
  const removedCount = compact.length - dna.length;
  const gcCount = (dna.match(/[GC]/g) ?? []).length;
  const gcContent = dna.length === 0 ? "0.0" : ((gcCount / dna.length) * 100).toFixed(1);
  const protein = translateDna(dna);

  return {
    aminoAcidFrequency: countAminoAcids(protein),
    codonCount: Math.floor(dna.length / 3),
    codonView: codons.join(" "),
    codons,
    dna,
    fastaTitle: parsedInput.title,
    formattedDna: formatSequence(dna),
    gcContent,
    length: dna.length,
    protein,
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
