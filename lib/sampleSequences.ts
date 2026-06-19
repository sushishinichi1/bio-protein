export type SampleSequence = {
  description: string;
  id: string;
  name: string;
  sequence: string;
};

export const SAMPLE_SEQUENCES: SampleSequence[] = [
  {
    description: "開始コドンと終止コドンを含む標準的な例です。",
    id: "standard-orf",
    name: "Standard ORF",
    sequence: `>standard_orf
ATGGCCATTGTA
ATGGGCCGCTGA
AAGGGTGCCCGATAG`,
  },
  {
    description: "ATGがなく、ORFが見つからない例です。",
    id: "no-start-codon",
    name: "No Start Codon",
    sequence: `>no_start_codon
GCCGCCATTGTA
ACGGGCCGCTGA
AAGGGTGCCCGATAG`,
  },
  {
    description: "ATGはありますが、終止コドンがない例です。",
    id: "no-stop-codon",
    name: "No Stop Codon",
    sequence: `>no_stop_codon
ATGGCCATTGTT
GGCGCCAAAGGT
GCCCGC`,
  },
  {
    description: "3塩基で割り切れず、余り塩基が出る例です。",
    id: "with-remainder-bases",
    name: "With Remainder Bases",
    sequence: `>with_remainder_bases
ATGGCCATTGTA
ATGGGCCGCTGA
AAGGGTGCCCGAT`,
  },
  {
    description: "開始候補のATGが複数ある例です。",
    id: "multiple-atg",
    name: "Multiple ATG",
    sequence: `>multiple_atg
CCCATGGCCATG
AAAGGGTGATAG`,
  },
];
