# Bio Protein Card

Bio Protein Card は、DNA / FASTA 配列の基礎学習から、UniProt、AlphaFold、PDB 構造可視化までを同じ Next.js アプリ内で試せる学習用 Web アプリです。

配列が RNA やタンパク質へ変換される流れを確認し、その後に実在タンパク質の基本情報、AI 予測構造、pLDDT / PAE の見方、既知 PDB 構造の探索へ進める構成になっています。

## Pages

| Path | 役割 |
| --- | --- |
| `/` | DNA / FASTA 配列ラボ。GC含量、RNA転写、コドン翻訳、ORF、reading frame、アミノ酸情報を確認します。 |
| `/uniprot` | UniProt accession から基本情報、タンパク質配列、外部リンクを軽く確認します。 |
| `/protein-explorer` | AlphaFold / pLDDT / PAE / Motion / Binder をまとめて探索する深掘りページです。 |
| `/structure` | PDB ID またはローカル構造ファイルを使う 3D 構造ビューアです。 |
| `/prediction` | 外部予測モデル向けの入力プレビューと比較メモを表示します。 |
| `/terms` | DNA、FASTA、ORF、UniProt、AlphaFold などの用語集です。 |
| `/about` | アプリの目的、使い方、注意事項を説明します。 |

## Main Features

- DNA / FASTA 入力とサンプル配列
- DNA 整形、GC含量、RNA転写、コドン翻訳
- タンパク質配列、ORF、reading frame、アミノ酸頻度の表示
- UniProt REST API からの基本情報取得
- UniProt 配列のプレビュー、全文表示、FASTA コピー
- AlphaFold DB の予測構造表示
- pLDDT の平均、最小、最大、残基数、信頼度帯の説明
- PAE の summary とヒートマップ表示
- Motion Card による柔らかそうな領域の学習用要約
- Binder Card による関連 PDB 構造、複合体、結合相手の手がかり表示
- 3Dmol.js を使った PDB / AlphaFold 構造のインタラクティブ 3D 表示
- PDB ID 入力とローカル構造ファイル読み込み

## Tech Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS
- 3Dmol.js
- UniProt REST API
- AlphaFold DB API
- RCSB PDB API

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Useful checks:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Example Inputs

UniProt examples:

- `P69905` - Human hemoglobin alpha
- `P68871` - Human hemoglobin beta
- `P01308` - Human insulin
- `P04637` - p53 tumor suppressor protein
- `P0DTC2` - SARS-CoV-2 spike protein
- `Q9BYF1` - ACE2 receptor

PDB examples:

- `1CRN` - Crambin
- `4HHB` - Hemoglobin
- `6VSB` - SARS-CoV-2 spike protein

## Notes And Safety

This app is for learning and visualization only.

- It is not a medical diagnosis tool.
- It is not intended for clinical decision-making.
- It is not a substitute for formal research-grade bioinformatics, structural biology, molecular dynamics, or experimental validation.
- Do not enter personal genome data, patient data, clinical data, private samples, or unpublished research sequences.
- Public example accessions and public PDB / AlphaFold records are the intended inputs.

AlphaFold, pLDDT, PAE, Motion Card, and Binder Card are presented as educational explanations. They help users learn how prediction confidence, relative domain uncertainty, possible flexible regions, and known PDB associations can be inspected. They are not experimental proof, molecular dynamics simulation, binding validation, affinity prediction, clinical evidence, or a formal research conclusion.
