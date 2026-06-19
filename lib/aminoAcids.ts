export type AminoAcidInfo = {
  name: string;
  jaName: string;
  property: string;
};

export const AMINO_ACIDS: Record<string, AminoAcidInfo> = {
  A: {
    name: "Alanine",
    jaName: "アラニン",
    property: "疎水性",
  },
  C: {
    name: "Cysteine",
    jaName: "システイン",
    property: "硫黄を含む・結合形成",
  },
  D: {
    name: "Aspartic acid",
    jaName: "アスパラギン酸",
    property: "負電荷・酸性",
  },
  E: {
    name: "Glutamic acid",
    jaName: "グルタミン酸",
    property: "負電荷・酸性",
  },
  F: {
    name: "Phenylalanine",
    jaName: "フェニルアラニン",
    property: "芳香族・疎水性",
  },
  G: {
    name: "Glycine",
    jaName: "グリシン",
    property: "小さい・柔軟",
  },
  H: {
    name: "Histidine",
    jaName: "ヒスチジン",
    property: "正電荷寄り・塩基性",
  },
  I: {
    name: "Isoleucine",
    jaName: "イソロイシン",
    property: "疎水性",
  },
  K: {
    name: "Lysine",
    jaName: "リシン",
    property: "正電荷・塩基性",
  },
  L: {
    name: "Leucine",
    jaName: "ロイシン",
    property: "疎水性",
  },
  M: {
    name: "Methionine",
    jaName: "メチオニン",
    property: "開始・疎水性",
  },
  N: {
    name: "Asparagine",
    jaName: "アスパラギン",
    property: "極性",
  },
  P: {
    name: "Proline",
    jaName: "プロリン",
    property: "環状・構造を曲げる",
  },
  Q: {
    name: "Glutamine",
    jaName: "グルタミン",
    property: "極性",
  },
  R: {
    name: "Arginine",
    jaName: "アルギニン",
    property: "正電荷・塩基性",
  },
  S: {
    name: "Serine",
    jaName: "セリン",
    property: "極性",
  },
  T: {
    name: "Threonine",
    jaName: "スレオニン",
    property: "極性",
  },
  V: {
    name: "Valine",
    jaName: "バリン",
    property: "疎水性",
  },
  W: {
    name: "Tryptophan",
    jaName: "トリプトファン",
    property: "芳香族・疎水性",
  },
  Y: {
    name: "Tyrosine",
    jaName: "チロシン",
    property: "芳香族・極性",
  },
  "*": {
    name: "Stop codon",
    jaName: "終止コドン",
    property: "翻訳終了",
  },
};

export const UNKNOWN_AMINO_ACID: AminoAcidInfo = {
  name: "Unknown",
  jaName: "Unknown",
  property: "不明",
};
