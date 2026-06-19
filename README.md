# Bio Protein Card

## English

### Overview

Bio Protein Card is a bioinformatics learning web app for entering DNA / FASTA sequences and visualizing RNA transcription, protein translation, ORF detection, amino acid frequency, and amino acid information.

It also integrates with the UniProt REST API to fetch real protein data by UniProt accession. From the UniProt page, users can open related resources in UniProt, AlphaFold DB, and PDB Search to explore sequence, function, and structure information.

### Main Features

- DNA / FASTA input
- DNA sequence formatting
- GC content calculation
- RNA transcription
- Codon translation
- ORF detection
- Amino acid frequency display
- Amino acid Japanese names and properties
- UniProt REST API integration
- External links to UniProt, AlphaFold DB, and PDB Search

### Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- UniProt REST API

### How to Use

1. Open the main Bio Protein Card page.
2. Enter or paste a DNA / FASTA sequence.
3. Check the formatted DNA, RNA, translated protein, ORF information, amino acid frequency, and codon mapping.
4. Open the UniProt Search page.
5. Enter a UniProt accession such as `P69905`.
6. Review real protein metadata, sequence, function, and external database links.

### Getting Started

```bash
npm install
npm run dev
```

Then open `http://localhost:3000` in your browser.

### External Database Integration

The UniProt Search page fetches protein information from the UniProt REST API. It also provides external links to:

- UniProt for sequence and functional annotations
- AlphaFold DB for AI-predicted structure information
- PDB Search for experimentally determined structures

### Roadmap

- Reading Frame 1 / 2 / 3 improvements
- 3D structure viewer
- Sample sequence presets
- More guided bioinformatics learning cards

## Japanese

### 概要

Bio Protein Card は、DNA / FASTA配列を入力し、RNA転写、タンパク質翻訳、ORF検出、アミノ酸頻度、アミノ酸情報を可視化するバイオインフォマティクス学習用Webアプリです。

UniProt REST APIと連携し、UniProt accessionから実在タンパク質の情報を取得できます。また、UniProt、AlphaFold DB、PDB Searchへの外部リンクを通じて、配列・機能・構造情報へ接続できます。

### 主な機能

- DNA / FASTA入力
- DNA整形
- GC含量計算
- RNA転写
- コドン翻訳
- ORF検出
- アミノ酸頻度表示
- アミノ酸の和名・性質表示
- UniProt REST API連携
- UniProt / AlphaFold DB / PDB Search 外部リンク

### 技術スタック

- Next.js
- React
- TypeScript
- Tailwind CSS
- UniProt REST API

### 使い方

1. Bio Protein Cardのメインページを開きます。
2. DNA / FASTA配列を入力または貼り付けます。
3. 整形DNA、RNA、翻訳タンパク質、ORF情報、アミノ酸頻度、コドン対応を確認します。
4. UniProt Searchページを開きます。
5. `P69905` などのUniProt accessionを入力します。
6. 実在タンパク質の情報、配列、機能、外部データベースリンクを確認します。

### 起動方法

```bash
npm install
npm run dev
```

ブラウザで `http://localhost:3000` を開きます。

### 外部データベース連携

UniProt Searchページでは、UniProt REST APIからタンパク質情報を取得します。さらに、以下の外部データベースへ移動できます。

- UniProt: 配列・機能アノテーションの確認
- AlphaFold DB: AI予測構造情報の確認
- PDB Search: 実験的に決定された構造の検索

### 今後の予定

- Reading Frame 1 / 2 / 3 の改善
- 3D structure viewer の追加
- sample sequence presets の追加
- 学習用カードの拡充
