"use client";

import { useEffect, useMemo, useState } from "react";
import { MolecularStructureViewer } from "@/components/MolecularStructureViewer";
import { fetchKnownBinderStructures, type BinderClassification, type KnownBinderStructure } from "@/lib/binders";

type BinderCardProps = {
  accession: string;
};

const CLASSIFICATION_LABELS: Record<BinderClassification, string> = {
  antibody: "antibody",
  ligand: "ligand",
  peptide: "peptide",
  "protein complex": "protein complex",
  structure: "structure",
};

const CLASSIFICATION_STYLES: Record<BinderClassification, string> = {
  antibody: "border-fuchsia-400/30 bg-fuchsia-400/10 text-fuchsia-100",
  ligand: "border-amber-400/30 bg-amber-400/10 text-amber-100",
  peptide: "border-sky-400/30 bg-sky-400/10 text-sky-100",
  "protein complex": "border-emerald-400/30 bg-emerald-400/10 text-emerald-100",
  structure: "border-neutral-700 bg-neutral-900 text-neutral-300",
};

export function BinderCard({ accession }: BinderCardProps) {
  const [structures, setStructures] = useState<KnownBinderStructure[]>([]);
  const [selectedPdbId, setSelectedPdbId] = useState("");
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const classificationCounts = useMemo(() => countClassifications(structures), [structures]);

  useEffect(() => {
    const controller = new AbortController();

    async function findStructures() {
      setIsLoading(true);
      setError("");
      setSelectedPdbId("");
      setIsDetailsOpen(false);
      setStructures([]);
      try {
        const nextStructures = await fetchKnownBinderStructures(accession, controller.signal);
        setStructures(nextStructures);
      } catch (caughtError) {
        if (caughtError instanceof DOMException && caughtError.name === "AbortError") return;
        setError("関連するPDB構造を取得できませんでした。時間をおいて再度お試しください。");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void findStructures();
    return () => controller.abort();
  }, [accession]);

  return (
    <section className="rounded-2xl border border-emerald-400/20 bg-neutral-900/70 p-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300">Binder Card</p>
          <h2 className="mt-1 text-lg font-semibold text-white">既知PDB構造と結合相手の手がかり</h2>
          <p className="mt-1 max-w-4xl text-sm leading-6 text-neutral-400">
            RCSB PDBからUniProt accessionに関連する既知構造を探し、結合相手や複合体の候補として要約します。
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            UniProt ID: <span className="font-mono text-emerald-200">{accession}</span>
          </p>
        </div>
        <a
          className="rounded-md border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-100 transition hover:bg-emerald-400/20"
          href={`https://www.rcsb.org/search?query=${accession}`}
          rel="noreferrer"
          target="_blank"
        >
          RCSB
        </a>
      </div>

      {isLoading ? <p className="mt-3 rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-400">RCSB PDBから関連構造を検索中...</p> : null}
      {error ? <p className="mt-3 rounded-md border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-sm text-amber-100">{error}</p> : null}
      {!isLoading && !error && structures.length === 0 ? (
        <p className="mt-3 rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2 text-sm text-neutral-400">
          このUniProt IDに関連するPDB構造は見つかりませんでした。
        </p>
      ) : null}

      {structures.length > 0 ? (
        <>
          <div className="mt-3 grid gap-2 text-xs sm:grid-cols-4">
            <Metric label="PDB hits" value={`${structures.length}`} />
            <Metric label="complex" value={`${classificationCounts["protein complex"]}`} />
            <Metric label="ligand" value={`${classificationCounts.ligand}`} />
            <Metric label="antibody/peptide" value={`${classificationCounts.antibody + classificationCounts.peptide}`} />
          </div>

          <button
            className="mt-3 rounded-md border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-emerald-400/60 hover:text-emerald-100"
            onClick={() => setIsDetailsOpen((current) => !current)}
            type="button"
          >
            {isDetailsOpen ? "Binder詳細を閉じる" : "Binder詳細を表示"}
          </button>

          {isDetailsOpen ? (
            <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {structures.map((structure) => (
                <StructureItem
                  isSelected={structure.pdbId === selectedPdbId}
                  key={structure.pdbId}
                  onSelect={setSelectedPdbId}
                  structure={structure}
                />
              ))}
            </div>
          ) : null}
        </>
      ) : null}

      {selectedPdbId ? (
        <section className="mt-3 rounded-lg border border-neutral-800 bg-neutral-950 p-3">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-white">{selectedPdbId} / 既知PDB構造3D表示</h3>
              <p className="mt-1 text-xs text-neutral-500">「この構造を見る」を押したPDBだけを表示します。</p>
            </div>
            <a
              className="rounded-md border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-emerald-400/60 hover:text-emerald-200"
              href={`https://files.rcsb.org/download/${selectedPdbId}.pdb`}
              rel="noreferrer"
              target="_blank"
            >
              PDBファイル
            </a>
          </div>
          <MolecularStructureViewer
            errorMessage="選択した既知PDB構造を3D表示できませんでした。RCSBの外部リンクから確認してください。"
            label={`${selectedPdbId} / known PDB structure`}
            size="compact"
            sourceUrl={`https://files.rcsb.org/download/${selectedPdbId}.pdb`}
          />
        </section>
      ) : null}

      <p className="mt-3 rounded-md border border-sky-400/20 bg-sky-400/5 px-3 py-2 text-xs leading-5 text-sky-100">
        interface residueなどの詳細な接触部位解析は未実装です。登録済み構造から複合体や結合相手を確認する学習用カードです。
      </p>
    </section>
  );
}

function StructureItem({
  isSelected,
  onSelect,
  structure,
}: {
  isSelected: boolean;
  onSelect: (pdbId: string) => void;
  structure: KnownBinderStructure;
}) {
  return (
    <article className={`flex min-h-56 flex-col rounded-lg border bg-neutral-950 p-3 ${isSelected ? "border-emerald-400/60" : "border-neutral-800"}`}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-mono text-lg font-semibold text-emerald-200">{structure.pdbId}</h3>
        <span className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${CLASSIFICATION_STYLES[structure.classification]}`}>
          {CLASSIFICATION_LABELS[structure.classification]}
        </span>
      </div>
      <p className="mt-3 line-clamp-3 text-sm leading-6 text-neutral-200">{structure.title}</p>
      <dl className="mt-3 grid gap-2 text-xs">
        <Metric label="chains" value={`${structure.chainCount}`} />
        <Metric label="method" value={structure.experimentalMethod} />
        <Metric label="resolution" value={structure.resolution ? `${structure.resolution.toFixed(2)} A` : "unknown"} />
      </dl>
      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <button
          className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
            isSelected
              ? "border-emerald-300 bg-emerald-400/20 text-emerald-100"
              : "border-emerald-400/40 bg-emerald-400/10 text-emerald-100 hover:bg-emerald-400/20"
          }`}
          onClick={() => onSelect(structure.pdbId)}
          type="button"
        >
          {isSelected ? "表示中" : "この構造を見る"}
        </button>
        <ExternalLink href={`https://www.rcsb.org/structure/${structure.pdbId}`} label="RCSB" />
        <ExternalLink href={`https://www.ebi.ac.uk/pdbe/entry/pdb/${structure.pdbId.toLowerCase()}`} label="PDBe-KB" />
      </div>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-neutral-800 bg-neutral-950 px-2.5 py-1.5">
      <dt className="text-neutral-500">{label}</dt>
      <dd className="mt-0.5 font-mono font-semibold text-neutral-100">{value}</dd>
    </div>
  );
}

function ExternalLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      className="rounded-md border border-neutral-700 bg-neutral-900 px-2.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-emerald-400/60 hover:text-emerald-200"
      href={href}
      rel="noreferrer"
      target="_blank"
    >
      {label}
    </a>
  );
}

function countClassifications(structures: KnownBinderStructure[]) {
  const counts: Record<BinderClassification, number> = {
    antibody: 0,
    ligand: 0,
    peptide: 0,
    "protein complex": 0,
    structure: 0,
  };

  for (const structure of structures) counts[structure.classification] += 1;
  return counts;
}
