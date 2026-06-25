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

const EXTERNAL_TOOLS = [
  { href: "https://protenix-server.com/", label: "Protenix Web Serverを開く" },
  { href: "https://paddlehelix.baidu.com/", label: "HelixFold3 Web Serverを開く" },
  { href: "https://alphafoldserver.com/", label: "AlphaFold Serverを開く" },
] as const;

type PredictionType =
  | "protein-only"
  | "protein-ligand complex"
  | "protein-nucleic-acid complex"
  | "protein-ligand-nucleic-acid complex";

type Preview = {
  dnaRna: string;
  ligand: string;
  predictionType: PredictionType;
  protein: string;
};

type CopyStatus = "idle" | "success" | "error";
type Engine = "Protenix" | "HelixFold3";

function getPredictionType(ligand: string, dnaRna: string): PredictionType {
  if (ligand && dnaRna) return "protein-ligand-nucleic-acid complex";
  if (ligand) return "protein-ligand complex";
  if (dnaRna) return "protein-nucleic-acid complex";
  return "protein-only";
}

function createCopyText(engine: Engine, preview: Preview) {
  const nucleicAcidKey = engine === "Protenix" ? "nucleic_acid_sequence" : "optional_dna_rna_sequence";
  return JSON.stringify(
    {
      engine,
      protein_sequence: preview.protein,
      ligand_smiles: preview.ligand,
      [nucleicAcidKey]: preview.dnaRna,
      prediction_type: preview.predictionType,
      note: "Preview only. Not submitted to external API.",
    },
    null,
    2,
  );
}

export function PredictionEngines() {
  const [protein, setProtein] = useState("");
  const [ligand, setLigand] = useState("");
  const [dnaRna, setDnaRna] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const [copyFallback, setCopyFallback] = useState("");

  function handlePreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedProtein = protein.replace(/\s/g, "").toUpperCase();
    const normalizedLigand = ligand.trim();
    const normalizedDnaRna = dnaRna.replace(/\s/g, "").toUpperCase();

    setPreview({
      dnaRna: normalizedDnaRna,
      ligand: normalizedLigand,
      predictionType: getPredictionType(normalizedLigand, normalizedDnaRna),
      protein: normalizedProtein,
    });
    setCopyStatus("idle");
    setCopyFallback("");
  }

  async function handleCopy(engine: Engine) {
    if (!preview) return;
    const copyText = createCopyText(engine, preview);
    try {
      await navigator.clipboard.writeText(copyText);
      setCopyStatus("success");
      setCopyFallback("");
    } catch {
      setCopyStatus("error");
      setCopyFallback(copyText);
    }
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
        <p className="mt-2 text-sm leading-6 text-neutral-400">Bio Protein Cardは外部予測APIへ自動送信しません。入力JSONをコピーし、外部ツール側で内容を確認してから実行してください。</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {EXTERNAL_TOOLS.map((tool) => (
            <ExternalToolLink href={tool.href} key={tool.href} label={tool.label} />
          ))}
        </div>
        <form className="mt-4 grid gap-3" onSubmit={handlePreview}>
          <Field label="タンパク質配列" onChange={setProtein} placeholder="例：MVLSPADKTNVKAA…" value={protein} />
          <Field label="リガンドSMILES" onChange={setLigand} placeholder="例：CCO" value={ligand} />
          <Field label="DNA/RNA配列（任意）" onChange={setDnaRna} placeholder="例：ATGCGT… / AUGCGU…" value={dnaRna} />
          <button className="w-fit rounded-md border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-400/20" type="submit">入力を確認</button>
        </form>
        {preview ? (
          <div className="mt-4 rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-4">
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              <Item label="タンパク質配列長" value={`${preview.protein.length} aa`} />
              <Item label="リガンドSMILES" value={preview.ligand || "なし"} />
              <Item label="DNA/RNA配列の有無" value={preview.dnaRna ? "あり" : "なし"} />
              <Item label="予測タイプ" value={preview.predictionType} />
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <CopyButton engine="Protenix" onCopy={handleCopy} />
              <CopyButton engine="HelixFold3" onCopy={handleCopy} />
            </div>
            <p aria-live="polite" className={`mt-3 text-xs ${copyStatus === "error" ? "text-amber-200" : "text-emerald-200"}`}>
              {copyStatus === "success" ? "コピーしました" : null}
              {copyStatus === "error" ? "コピーできませんでした。手動で選択してコピーしてください。" : null}
            </p>
            {copyFallback ? <textarea aria-label="手動コピー用テキスト" className="mt-2 min-h-56 w-full resize-y rounded-md border border-amber-400/30 bg-neutral-950 p-3 font-mono text-xs text-neutral-200 outline-none focus:border-amber-300" readOnly value={copyFallback} /> : null}
          </div>
        ) : null}
        <p className="mt-4 rounded-md border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-xs text-amber-100">この機能はプレビューです。入力内容は外部APIには送信されません。</p>
      </section>
    </div>
  );
}

function CopyButton({ engine, onCopy }: { engine: Engine; onCopy: (engine: Engine) => Promise<void> }) {
  return <button className="rounded-md border border-sky-400/40 bg-sky-400/10 px-4 py-2 text-sm font-semibold text-sky-100 transition hover:bg-sky-400/20" onClick={() => void onCopy(engine)} type="button">{engine}用入力をコピー</button>;
}

function ExternalToolLink({ href, label }: { href: string; label: string }) {
  return <a className="rounded-md border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-400/20" href={href} rel="noopener noreferrer" target="_blank">{label}</a>;
}

function Item({ label, value }: { label: string; value: string }) {
  return <div><dt className="font-medium text-neutral-500">{label}</dt><dd className="break-words text-neutral-200">{value}</dd></div>;
}

function Field({ label, onChange, placeholder, value }: { label: string; onChange: (value: string) => void; placeholder: string; value: string }) {
  return <label className="text-xs font-medium text-neutral-300">{label}<textarea className="mt-1 min-h-20 w-full resize-y rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 font-mono text-sm text-emerald-100 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20" onChange={(event) => onChange(event.target.value)} placeholder={placeholder} spellCheck={false} value={value} /></label>;
}
