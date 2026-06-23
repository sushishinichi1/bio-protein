"use client";

import { FormEvent, useState } from "react";

const MODELS = [
  {
    name: "AlphaFold 3",
    organization: "Google DeepMind / Isomorphic Labs",
    target: "タンパク質、DNA、RNA、リガンド、イオン",
    input: "タンパク質配列、DNA/RNA配列、リガンド情報",
    output: "複合体の3D構造、信頼度",
    position: "本家・基準モデル",
    note: "利用制限あり。現段階では直接API連携ではなく比較対象として表示。",
  },
  {
    name: "Protenix",
    organization: "中国 / ByteDance",
    target: "Protein + X、タンパク質、リガンド、DNA、RNA、イオン",
    input: "protein sequence、ligand、DNA/RNA sequence",
    output: "予測された複合体構造、構造ファイル",
    position: "中国系のAlphaFold 3型オープン代替候補",
    note: "無料・オープンソース寄り。まずは比較カードと入力UIから導入。",
  },
  {
    name: "HelixFold3",
    organization: "中国 / Baidu / PaddleHelix",
    target: "タンパク質、リガンド、DNA/RNA、抗原抗体",
    input: "protein sequence、ligand SMILES、optional DNA/RNA sequence",
    output: "predicted structure、confidence、downloadable structure file",
    position: "中国系の実用API候補",
    note: "API利用は有料・制限ありの可能性があるため、現段階では実行せず比較表示のみ。",
  },
] as const;

type Preview = {
  dnaRna: string;
  ligand: string;
  proteinLength: number;
  ready: boolean;
};

export function PredictionEngines() {
  const [protein, setProtein] = useState("");
  const [ligand, setLigand] = useState("");
  const [dnaRna, setDnaRna] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);

  function handlePreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedProtein = protein.replace(/\s/g, "").toUpperCase();
    setPreview({
      dnaRna: dnaRna.replace(/\s/g, "").toUpperCase() || "未入力（任意）",
      ligand: ligand.trim() || "未入力",
      proteinLength: normalizedProtein.length,
      ready: normalizedProtein.length > 0,
    });
  }

  return (
    <div className="grid gap-4">
      <section className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 sm:p-5">
        <h2 className="text-xl font-semibold text-white">次世代構造予測モデル</h2>
        <p className="mt-2 max-w-4xl text-sm leading-6 text-neutral-400">AlphaFold 3以後は、タンパク質単体だけでなく、リガンド、DNA、RNA、イオンなどを含む複合体構造を予測する方向に進んでいます。ここでは、Bio Protein Cardで今後連携候補になるモデルを比較します。</p>
        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {MODELS.map((model) => (
            <article className="flex flex-col rounded-xl border border-neutral-800 bg-neutral-950 p-4" key={model.name}>
              <div className="flex items-center justify-between gap-2"><h3 className="text-lg font-semibold text-emerald-200">{model.name}</h3><span className="rounded-full border border-neutral-700 px-2 py-1 text-[10px] text-neutral-400">比較表示</span></div>
              <dl className="mt-3 grid gap-2 text-xs leading-5">
                <Item label="国 / 組織" value={model.organization} />
                <Item label="対象" value={model.target} />
                <Item label="入力形式" value={model.input} />
                <Item label="出力形式" value={model.output} />
                <Item label="位置づけ" value={model.position} />
                <Item label="料金 / 制限" value={model.note} />
              </dl>
              <button className="mt-auto pt-4 text-left text-xs text-neutral-600" disabled type="button">予測実行は準備中</button>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-4 sm:p-5">
        <h2 className="text-xl font-semibold text-white">予測入力プレビュー</h2>
        <p className="mt-2 text-sm leading-6 text-neutral-400">将来的にProtenixやHelixFold3へ送る入力形式です。現在はAPI実行せず、入力内容の確認だけを行います。</p>
        <form className="mt-4 grid gap-3" onSubmit={handlePreview}>
          <Field label="タンパク質配列" onChange={setProtein} placeholder="例：MVLSPADKTNVKAA…" value={protein} />
          <Field label="リガンドSMILES" onChange={setLigand} placeholder="例：CCO" value={ligand} />
          <Field label="DNA/RNA配列（任意）" onChange={setDnaRna} placeholder="例：ATGCGT… / AUGCGU…" value={dnaRna} />
          <button className="w-fit rounded-md border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-400/20" type="submit">入力を確認</button>
        </form>
        {preview ? (
          <dl aria-live="polite" className="mt-4 grid gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4 text-sm sm:grid-cols-2">
            <Item label="タンパク質配列長" value={`${preview.proteinLength} aa`} />
            <Item label="リガンドSMILES" value={preview.ligand} />
            <Item label="DNA/RNA配列" value={preview.dnaRna} />
            <Item label="状態" value={preview.ready ? "予測入力として利用可能" : "タンパク質配列を入力してください"} />
          </dl>
        ) : null}
        <p className="mt-4 rounded-md border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-xs text-amber-100">この機能は現在プレビューです。外部予測APIには送信されません。</p>
      </section>
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return <div><dt className="font-medium text-neutral-500">{label}</dt><dd className="break-words text-neutral-200">{value}</dd></div>;
}

function Field({ label, onChange, placeholder, value }: { label: string; onChange: (value: string) => void; placeholder: string; value: string }) {
  return <label className="text-xs font-medium text-neutral-300">{label}<textarea className="mt-1 min-h-20 w-full resize-y rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 font-mono text-sm text-emerald-100 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20" onChange={(event) => onChange(event.target.value)} placeholder={placeholder} spellCheck={false} value={value} /></label>;
}
