"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const TERM_CATEGORIES = ["Sequence", "Translation", "Structure", "Database"] as const;

type TermCategory = (typeof TERM_CATEGORIES)[number];

export type BioTerm = {
  term: string;
  shortLabel: string;
  description: string;
  example: string;
  category: TermCategory;
  relatedTerms: string[];
};

const BIO_TERMS: BioTerm[] = [
  {
    term: "DNA",
    shortLabel: "遺伝情報の設計図",
    description: "A・T・G・Cの4種類の塩基で遺伝情報を保存する分子です。このアプリでは、入力したDNA配列をもとにタンパク質配列を調べます。",
    example: "ATGGCC... のように塩基を1文字ずつ並べて表します。",
    category: "Sequence",
    relatedTerms: ["RNA", "mRNA", "GC content"],
  },
  {
    term: "RNA",
    shortLabel: "DNAの情報を使う分子",
    description: "DNAの情報を写し取ったり、タンパク質合成を助けたりする分子です。DNAのT（チミン）の代わりにU（ウラシル）を使います。",
    example: "DNAのATGGCCに対応するRNAはAUGGCCです。",
    category: "Sequence",
    relatedTerms: ["DNA", "mRNA", "Codon"],
  },
  {
    term: "mRNA",
    shortLabel: "タンパク質の作業用コピー",
    description: "DNAから必要な情報を写し取り、タンパク質を作る場所へ運ぶRNAです。配列は3塩基ずつ読み取られます。",
    example: "mRNAのAUGは、多くの場合タンパク質合成の開始位置になります。",
    category: "Translation",
    relatedTerms: ["RNA", "Codon", "Protein"],
  },
  {
    term: "Codon",
    shortLabel: "3塩基の読み取り単位",
    description: "DNAやmRNAの配列を3文字ずつ区切った単位です。各コドンは、1つのアミノ酸または翻訳の開始・終了を指定します。",
    example: "ATG / GCC / ATT のように3塩基ずつ区切ります。",
    category: "Translation",
    relatedTerms: ["Amino acid", "Start codon", "Stop codon"],
  },
  {
    term: "Amino acid",
    shortLabel: "タンパク質の部品",
    description: "タンパク質を組み立てる基本単位です。このアプリの変換結果では、M、A、Lなどの1文字記号で表示されます。",
    example: "Mはメチオニン、Aはアラニンを表します。",
    category: "Translation",
    relatedTerms: ["Codon", "Protein"],
  },
  {
    term: "Protein",
    shortLabel: "アミノ酸がつながった分子",
    description: "多数のアミノ酸が順番につながり、折りたたまれて働く分子です。酵素、受容体、体の構造など多くの役割を担います。",
    example: "変換結果のMAIVMGR...はタンパク質のアミノ酸配列です。",
    category: "Structure",
    relatedTerms: ["Amino acid", "UniProt", "AlphaFold DB"],
  },
  {
    term: "Start codon",
    shortLabel: "翻訳開始の目印",
    description: "タンパク質への変換を始める目印となるコドンです。DNAでは通常ATGで、メチオニン（M）を指定します。",
    example: "ATG GCC ATT... では先頭のATGが開始コドンです。",
    category: "Translation",
    relatedTerms: ["Codon", "Stop codon", "ORF"],
  },
  {
    term: "Stop codon",
    shortLabel: "翻訳終了の目印",
    description: "タンパク質への変換を終えるコドンです。アミノ酸は指定せず、このアプリでは * などで示されることがあります。",
    example: "DNAではTAA、TAG、TGAの3種類があります。",
    category: "Translation",
    relatedTerms: ["Codon", "Start codon", "ORF"],
  },
  {
    term: "ORF",
    shortLabel: "タンパク質になり得る範囲",
    description: "Open Reading Frameの略です。開始コドンから終了コドンまで、途中で途切れずに読める配列の範囲を指します。",
    example: "ATGから始まり、同じ読み枠のTAA・TAG・TGAで終わる範囲です。",
    category: "Translation",
    relatedTerms: ["Start codon", "Stop codon", "Reading frame"],
  },
  {
    term: "Reading frame",
    shortLabel: "3塩基を読む位置",
    description: "配列をどの文字から3つずつ区切るかという読み方です。開始位置が1文字ずれると、できるコドンとアミノ酸配列が変わります。",
    example: "ATGGCC...は ATG/GCC... または TGG/CC... のように読めます。",
    category: "Translation",
    relatedTerms: ["Codon", "ORF"],
  },
  {
    term: "GC content",
    shortLabel: "GとCの割合",
    description: "DNA配列全体のうち、G（グアニン）とC（シトシン）が占める割合です。配列の特徴をつかむ基本的な指標です。",
    example: "GとCが合計50文字ある100塩基の配列ならGC含量は50%です。",
    category: "Sequence",
    relatedTerms: ["DNA", "FASTA"],
  },
  {
    term: "FASTA",
    shortLabel: "配列を保存する形式",
    description: ">で始まる見出し行と、その下の配列からなるシンプルなファイル形式です。DNA、RNA、タンパク質の配列交換によく使われます。",
    example: ">sample_protein の次の行に MAIVMGR... と記述します。",
    category: "Sequence",
    relatedTerms: ["DNA", "Protein", "UniProt"],
  },
  {
    term: "UniProt",
    shortLabel: "タンパク質情報データベース",
    description: "タンパク質の配列、名前、働き、生物種などを検索できるデータベースです。このアプリのUniProt Searchでも情報を確認できます。",
    example: "アクセッション番号 P69905 でヒトのヘモグロビン情報を探せます。",
    category: "Database",
    relatedTerms: ["Protein", "FASTA", "PDB"],
  },
  {
    term: "AlphaFold DB",
    shortLabel: "予測立体構造データベース",
    description: "AIで予測されたタンパク質の立体構造を公開するデータベースです。実験構造がないタンパク質の形を考える手がかりになります。",
    example: "UniProtのアクセッション番号から予測構造を探せます。",
    category: "Database",
    relatedTerms: ["Protein", "PDB", "UniProt"],
  },
  {
    term: "PDB",
    shortLabel: "立体構造データベース",
    description: "Protein Data Bankの略で、実験などで決められたタンパク質や核酸の3D構造を公開しています。PDB IDで構造を識別します。",
    example: "1CRNのような4文字のPDB IDで構造を検索します。",
    category: "Database",
    relatedTerms: ["Protein", "AlphaFold DB", "UniProt"],
  },
];

const CATEGORY_STYLES: Record<TermCategory, string> = {
  Sequence: "border-sky-400/25 bg-sky-400/10 text-sky-300",
  Translation: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  Structure: "border-violet-400/25 bg-violet-400/10 text-violet-300",
  Database: "border-amber-400/25 bg-amber-400/10 text-amber-300",
};

export default function TermsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<TermCategory | "All">("All");

  const filteredTerms = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();

    return BIO_TERMS.filter((item) => {
      const matchesCategory = category === "All" || item.category === category;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        [item.term, item.description, item.category].some((value) =>
          value.toLocaleLowerCase().includes(normalizedQuery),
        );

      return matchesCategory && matchesQuery;
    });
  }, [category, query]);

  return (
    <main className="min-h-screen bg-neutral-950 px-3 py-3 text-neutral-100 sm:px-5 sm:py-5 lg:px-6">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
              Bio Protein Card v16
            </p>
            <h1 className="text-xl font-semibold text-white sm:text-2xl">Terms / Glossary</h1>
          </div>
          <nav className="flex items-center gap-3 text-xs font-medium sm:text-sm">
            <Link className="text-emerald-300 transition hover:text-emerald-200" href="/">
              Bio Protein Cardへ戻る
            </Link>
            <Link className="text-emerald-300 transition hover:text-emerald-200" href="/uniprot">
              UniProt Search
            </Link>
          </nav>
        </header>

        <section className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 shadow-2xl shadow-black/20 sm:p-6">
          <div className="max-w-3xl">
            <p className="text-sm leading-6 text-neutral-300 sm:text-base">
              配列の変換結果や3D構造で見かける言葉を、アプリの表示と結びつけて確認できます。
            </p>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-[minmax(0,1fr)_14rem]">
            <label className="group">
              <span className="mb-1.5 block text-xs font-medium text-neutral-400">キーワード検索</span>
              <div className="flex items-center rounded-xl border border-neutral-700 bg-neutral-950 transition focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/15">
                <span className="pl-3 text-neutral-500" aria-hidden="true">⌕</span>
                <input
                  className="w-full bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-neutral-600"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="例: codon、配列、Database"
                />
              </div>
            </label>

            <label>
              <span className="mb-1.5 block text-xs font-medium text-neutral-400">カテゴリ</span>
              <select
                className="w-full rounded-xl border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm text-white outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15"
                value={category}
                onChange={(event) => setCategory(event.target.value as TermCategory | "All")}
              >
                <option value="All">すべてのカテゴリ</option>
                {TERM_CATEGORIES.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section aria-live="polite">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium text-neutral-300">
              {filteredTerms.length} / {BIO_TERMS.length} terms
            </h2>
            {(query || category !== "All") && (
              <button
                className="text-xs font-medium text-emerald-300 transition hover:text-emerald-200"
                type="button"
                onClick={() => { setQuery(""); setCategory("All"); }}
              >
                絞り込みをクリア
              </button>
            )}
          </div>

          {filteredTerms.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredTerms.map((item) => (
                <article
                  key={item.term}
                  className="flex min-h-72 flex-col rounded-2xl border border-neutral-800 bg-neutral-900 p-5 transition hover:border-neutral-700 hover:bg-neutral-900/90"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-white">{item.term}</h2>
                      <p className="mt-0.5 text-sm font-medium text-emerald-300">{item.shortLabel}</p>
                    </div>
                    <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${CATEGORY_STYLES[item.category]}`}>
                      {item.category}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-neutral-300">{item.description}</p>

                  <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950/70 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">Example</p>
                    <p className="mt-1 text-xs leading-5 text-neutral-300">{item.example}</p>
                  </div>

                  <div className="mt-auto pt-4">
                    <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">Related terms</p>
                    <div className="flex flex-wrap gap-1.5">
                      {item.relatedTerms.map((relatedTerm) => (
                        <span key={relatedTerm} className="rounded-md bg-neutral-800 px-2 py-1 text-[11px] text-neutral-300">
                          {relatedTerm}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-neutral-700 bg-neutral-900/50 px-5 py-14 text-center">
              <p className="font-medium text-neutral-200">該当する用語がありません</p>
              <p className="mt-1 text-sm text-neutral-500">キーワードやカテゴリを変更してみてください。</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
