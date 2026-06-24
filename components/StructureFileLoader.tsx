"use client";

import { ChangeEvent, useRef, useState } from "react";
import { MolecularStructureViewer } from "@/components/MolecularStructureViewer";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const SUPPORTED_EXTENSIONS = ["pdb", "cif", "mmcif"] as const;

type StructureFormat = "pdb" | "cif";
type LoadedFile = {
  data: string;
  format: StructureFormat;
  name: string;
};

function getFileFormat(fileName: string): StructureFormat | null {
  const extension = fileName.split(".").pop()?.toLowerCase();
  if (!extension || !SUPPORTED_EXTENSIONS.includes(extension as (typeof SUPPORTED_EXTENSIONS)[number])) return null;
  return extension === "pdb" ? "pdb" : "cif";
}

export function StructureFileLoader() {
  const [loadedFile, setLoadedFile] = useState<LoadedFile | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const readIdRef = useRef(0);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    const readId = ++readIdRef.current;
    setLoadedFile(null);
    setMessage("");
    setError("");
    if (!file) return;

    const format = getFileFormat(file.name);
    if (!format) {
      setError("対応している形式は .pdb / .cif / .mmcif です。");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("ファイルサイズは10MB以下にしてください。");
      return;
    }

    try {
      const data = await file.text();
      if (readId !== readIdRef.current) return;
      if (!data.trim()) throw new Error("Empty structure file");
      setLoadedFile({ data, format, name: file.name });
      setMessage("ファイルを読み込みました");
    } catch {
      if (readId !== readIdRef.current) return;
      setError("ファイルを読み込めませんでした。形式または内容を確認してください。");
    }
  }

  return (
    <section className="rounded-lg border border-sky-400/20 bg-neutral-900 p-3 shadow-2xl shadow-black/30 sm:p-4">
      <h2 className="text-xl font-semibold text-white">予測結果ファイルを表示</h2>
      <p className="mt-1 text-sm leading-6 text-neutral-400">Protenix、HelixFold3、AlphaFold系モデルで出力された PDB / CIF / mmCIF ファイルを読み込み、3D構造として表示します。ファイル内容は外部APIへ送信されません。</p>

      <label className="mt-4 block text-xs font-medium text-neutral-300 sm:text-sm">
        PDB / CIF / mmCIFファイルを選択
        <input accept=".pdb,.cif,.mmcif" className="mt-1 block w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-neutral-300 file:mr-3 file:rounded file:border-0 file:bg-sky-400/15 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-sky-100 hover:file:bg-sky-400/25" onChange={(event) => void handleFileChange(event)} type="file" />
      </label>

      {message ? <p aria-live="polite" className="mt-3 rounded-md border border-emerald-400/25 bg-emerald-400/5 px-3 py-2 text-sm text-emerald-200">{message}</p> : null}
      {error ? <p aria-live="assertive" className="mt-3 rounded-md border border-red-400/25 bg-red-400/5 px-3 py-2 text-sm text-red-200">{error}</p> : null}

      {loadedFile ? (
        <div className="mt-4">
          <p className="mb-2 text-xs font-medium text-sky-200">予測結果ファイル</p>
          <MolecularStructureViewer errorMessage="ファイルを読み込めませんでした。形式または内容を確認してください。" format={loadedFile.format} label={`アップロード構造：${loadedFile.name}`} sourceData={loadedFile.data} />
          <p className="mt-2 text-xs text-neutral-500">マウスまたはタッチ操作で回転、拡大・縮小できます。</p>
        </div>
      ) : null}

      <p className="mt-4 rounded-md border border-amber-400/20 bg-amber-400/5 px-3 py-2 text-xs text-amber-100">現在はローカル表示のみです。ファイル内容は外部サーバーへ送信されません。</p>
    </section>
  );
}
