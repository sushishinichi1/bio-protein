import Link from "next/link";

const sections = [
  {
    title: "Bio Protein Cardとは",
    body: "Bio Protein Card は、DNA配列がRNAやタンパク質へ変換される流れを可視化する学習用Webアプリです。DNA / FASTA配列を入力すると、配列の整形、GC含量、RNA転写、コドン翻訳、タンパク質配列、ORF情報を確認できます。",
  },
  {
    title: "何ができるか",
    body: "サンプルまたは自分で用意した学習用配列を使い、DNA → RNA → タンパク質の流れを追えます。UniProt / ユニプロットでは実在するタンパク質の情報を調べ、Structure ViewerではPDBの立体構造を回転・拡大して観察できます。",
  },
  {
    title: "遺伝子検査ではないこと",
    body: "このアプリは遺伝子検査や医療診断を行うものではありません。個人の遺伝情報を判定するのではなく、DNA・RNA・タンパク質の関係を理解するための学習ツールです。",
  },
  {
    title: "使っている技術",
    body: "Next.js、React、TypeScript、Tailwind CSSを使用しています。立体構造の表示には3Dmol.jsを利用しています。",
  },
  {
    title: "使っているAPI",
    body: "UniProt REST APIを使用し、UniProt accession番号から実在するタンパク質の名前、配列、生物種、機能情報などを取得します。",
  },
  {
    title: "このアプリで学べること",
    body: "塩基配列の読み方、GC含量、転写、コドンとアミノ酸の対応、ORF、タンパク質の配列・機能・立体構造、そして生物学データベースの役割を一つの流れで学べます。",
  },
  {
    title: "今後の予定",
    body: "Structure ViewerとPDB / AlphaFold DB連携の強化、3D構造ビューアの改善、Reading frame表示の改善、学習用カードの拡充を予定しています。",
  },
] as const;

export default function AboutPage() {
  return (
    <main className="bg-neutral-950 px-3 py-8 text-neutral-100 sm:px-5 lg:px-6">
      <div className="mx-auto w-full max-w-5xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">About this project</p>
        <h1 className="mt-2 text-3xl font-semibold text-white">DNAから構造まで、つながりを見て学ぶ。</h1>
        <p className="mt-4 max-w-3xl leading-7 text-neutral-300">
          はじめてバイオインフォマティクスに触れる人が、「何が起きているのか」を配列とカードで確かめられるポートフォリオアプリです。
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {sections.map((section) => (
            <section key={section.title} className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5">
              <h2 className="text-lg font-semibold text-emerald-300">{section.title}</h2>
              <p className="mt-3 text-sm leading-6 text-neutral-300">{section.body}</p>
            </section>
          ))}
        </div>

        <aside className="mt-6 rounded-2xl border border-amber-400/25 bg-amber-400/10 p-5">
          <h2 className="font-semibold text-amber-200">注意事項 / Disclaimer</h2>
          <p className="mt-2 text-sm leading-6 text-amber-100/80">
            このアプリは学習・可視化目的のツールです。医療診断、遺伝子検査、臨床判断、正式な研究解析には使用しないでください。個人の遺伝情報や医療データは入力しないでください。
          </p>
        </aside>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-emerald-300" href="/">
            DNA配列を試す
          </Link>
          <Link className="rounded-lg border border-neutral-700 px-4 py-2 text-sm font-semibold text-neutral-200 transition hover:border-emerald-400 hover:text-emerald-300" href="/uniprot">
            UniProt Searchへ
          </Link>
        </div>
      </div>
    </main>
  );
}
