# Bio Protein Card v16

Bio Protein Card is a learning and visualization web app for exploring how DNA sequences relate to RNA and proteins. DNA / FASTA input can be formatted and analyzed for GC content, RNA transcription, codon translation, protein sequence, ORFs, reading frames, and amino acid information.

## Demo URL

Coming soon. Add the deployed URL here.

## Screenshots

Coming soon. Suggested screenshots: Main sequence analysis, UniProt Search, Structure Viewer, and About.

## Main Features

- DNA / FASTA input and sample presets
- DNA formatting and GC content calculation
- RNA transcription and codon translation
- Protein sequence, ORF, reading frame, and amino acid displays
- Terms / Glossary for beginners
- UniProt REST API integration
- Interactive PDB 3D Structure Viewer
- External links to UniProt, AlphaFold DB, and PDB Search
- About page with learning goals and safety guidance

## Pages

- `/` — DNA / FASTA sequence analysis
- `/terms` — Terms / Glossary
- `/uniprot` — UniProt / ユニプロット protein search
- `/structure` — PDB 3D Structure Viewer and AlphaFold DB links
- `/about` — Project purpose, technology, API, learning goals, and disclaimer

## Beginner Input Examples

### UniProt Search

- `P69905` — Human hemoglobin alpha
- `P68871` — Human hemoglobin beta
- `P01308` — Human insulin
- `P04637` — p53 tumor suppressor protein
- `P0DTC2` — SARS-CoV-2 spike protein
- `Q9BYF1` — ACE2 receptor

### Structure Viewer

PDB examples:

- `1CRN` — Crambin
- `4HHB` — Hemoglobin
- `6VSB` — SARS-CoV-2 spike protein

UniProt / AlphaFold DB examples:

- `P69905` — Hemoglobin alpha
- `P01308` — Insulin
- `P0DTC2` — SARS-CoV-2 spike protein

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- 3Dmol.js
- UniProt REST API

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Disclaimer

This app is for learning and visualization purposes only. It is not intended for genetic testing, clinical diagnosis, medical decision-making, or production-grade biological analysis. Please do not enter personal genetic data or clinical data.

## 日本語

Bio Protein Card は、DNA配列がRNAやタンパク質へ変換される流れを可視化する学習用Webアプリです。DNA / FASTA配列を入力すると、配列の整形、GC含量、RNA転写、コドン翻訳、タンパク質配列、ORF情報などを確認できます。

`/about` では、アプリの目的、できること、使用技術、UniProt REST API、このアプリで学べること、今後の予定を紹介しています。

UniProt Searchには `P69905`、`P68871`、`P01308`、`P04637`、`P0DTC2`、`Q9BYF1` の入力例があります。Structure ViewerにはPDB IDの `1CRN`、`4HHB`、`6VSB` と、AlphaFold DBで確認できる `P69905`、`P01308`、`P0DTC2` の例があります。

### 注意事項

このアプリは学習・可視化目的のツールです。遺伝子検査、医療診断、臨床判断、正式な研究解析を目的としたものではありません。個人の遺伝情報や医療データは入力しないでください。

## Roadmap / 今後の予定

- Structure Viewer enhancements
- Stronger PDB / AlphaFold DB integration
- Improved 3D structure controls
- Reading frame display improvements
- More guided learning cards
