"use client";

import type { FormEvent, ReactNode } from "react";
import { proteinDesignSchema, type ProteinDesignInput } from "@/lib/proteinDesign";

export type ProteinDesignFormValues = {
  chainId: string;
  fixedResidues: string;
  pdbId: string;
  sequenceCount: string;
  temperature: string;
};

type ProteinDesignFormProps = {
  errors: Partial<Record<keyof ProteinDesignFormValues, string>>;
  isRunning: boolean;
  onChange: (values: ProteinDesignFormValues) => void;
  onInvalid: () => void;
  onLoadSample: () => void;
  onSubmit: (input: ProteinDesignInput) => Promise<void> | void;
  values: ProteinDesignFormValues;
};

const CHAIN_OPTIONS = ["A", "B", "C", "D"] as const;
const INPUT_CLASS =
  "w-full rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20";

export function ProteinDesignForm({
  errors,
  isRunning,
  onChange,
  onInvalid,
  onLoadSample,
  onSubmit,
  values,
}: ProteinDesignFormProps) {
  function updateValue<Key extends keyof ProteinDesignFormValues>(key: Key, value: ProteinDesignFormValues[Key]) {
    onChange({ ...values, [key]: value });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = proteinDesignSchema.safeParse(values);

    if (result.success) {
      void onSubmit(result.data);
      return;
    }

    onInvalid();
  }

  return (
    <form className="rounded-lg border border-neutral-800 bg-neutral-900/70 p-4" onSubmit={handleSubmit}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300">ProteinMPNN mock</p>
          <h1 className="mt-1 text-xl font-semibold text-white sm:text-2xl">Protein Design</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-neutral-400">
            Jobs are submitted to the local mock API only. No external ProteinMPNN service or subprocess is called.
          </p>
        </div>
        <button
          className="rounded-md border border-sky-400/40 bg-sky-400/10 px-3 py-2 text-sm font-semibold text-sky-100 transition hover:bg-sky-400/20"
          disabled={isRunning}
          onClick={onLoadSample}
          type="button"
        >
          Top7 (PDB: 1QYS) sample
        </button>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <Field error={errors.pdbId} label="PDB ID">
          <input
            className={`${INPUT_CLASS} font-mono uppercase`}
            maxLength={4}
            onChange={(event) => updateValue("pdbId", event.target.value)}
            placeholder="1QYS"
            value={values.pdbId}
          />
        </Field>

        <Field error={errors.chainId} label="Chain">
          <select className={INPUT_CLASS} onChange={(event) => updateValue("chainId", event.target.value)} value={values.chainId}>
            {CHAIN_OPTIONS.map((chain) => (
              <option key={chain} value={chain}>
                Chain {chain}
              </option>
            ))}
          </select>
        </Field>

        <Field error={errors.sequenceCount} label="Number of sequences">
          <input
            className={INPUT_CLASS}
            max={64}
            min={1}
            onChange={(event) => updateValue("sequenceCount", event.target.value)}
            type="number"
            value={values.sequenceCount}
          />
        </Field>

        <Field error={errors.temperature} label="Sampling temperature">
          <input
            className={INPUT_CLASS}
            max={1}
            min={0.05}
            onChange={(event) => updateValue("temperature", event.target.value)}
            step={0.05}
            type="number"
            value={values.temperature}
          />
        </Field>
      </div>

      <Field error={errors.fixedResidues} label="Fixed residue numbers">
        <input
          className={`${INPUT_CLASS} font-mono`}
          onChange={(event) => updateValue("fixedResidues", event.target.value)}
          placeholder="12, 25-28, 44"
          value={values.fixedResidues}
        />
      </Field>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          className="rounded-md border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-400/20 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isRunning}
          type="submit"
        >
          {isRunning ? "Running..." : "Run"}
        </button>
        <p className="text-xs text-neutral-500">sequence count: 1-64 / temperature: 0.05-1.0</p>
      </div>
    </form>
  );
}

function Field({ children, error, label }: { children: ReactNode; error?: string; label: string }) {
  return (
    <label className="mt-3 block text-xs font-medium text-neutral-300">
      {label}
      <div className="mt-1">{children}</div>
      {error ? <p className="mt-1 text-xs leading-5 text-rose-200">{error}</p> : null}
    </label>
  );
}
