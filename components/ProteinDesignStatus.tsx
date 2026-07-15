type ProteinDesignRunStatus = "idle" | "queued" | "running" | "success" | "error";

type ProteinDesignStatusProps = {
  errorMessage?: string;
  jobId?: string;
  progress?: number;
  status: ProteinDesignRunStatus;
};

const STATUS_COPY: Record<ProteinDesignRunStatus, { className: string; label: string; text: string }> = {
  error: {
    className: "border-rose-400/30 bg-rose-400/10 text-rose-100",
    label: "Failed",
    text: "Check the request and run the mock job again.",
  },
  idle: {
    className: "border-neutral-800 bg-neutral-950 text-neutral-300",
    label: "Ready",
    text: "Enter a PDB ID, chain, and generation settings.",
  },
  queued: {
    className: "border-sky-400/30 bg-sky-400/10 text-sky-100",
    label: "Queued",
    text: "The mock design job has been queued.",
  },
  running: {
    className: "border-sky-400/30 bg-sky-400/10 text-sky-100",
    label: "Running",
    text: "Polling the local mock ProteinMPNN job.",
  },
  success: {
    className: "border-emerald-400/30 bg-emerald-400/10 text-emerald-100",
    label: "Complete",
    text: "Mock generated sequences are ready.",
  },
};

export function ProteinDesignStatus({ errorMessage, jobId, progress = 0, status }: ProteinDesignStatusProps) {
  const copy = STATUS_COPY[status];
  const showProgress = status === "queued" || status === "running";

  return (
    <section aria-live="polite" className={`rounded-lg border px-4 py-3 ${copy.className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em]">{copy.label}</p>
          <p className="mt-1 text-sm leading-6">{errorMessage || copy.text}</p>
          {jobId ? <p className="mt-1 font-mono text-xs opacity-80">{jobId}</p> : null}
        </div>
        {showProgress ? (
          <div className="min-w-36">
            <p className="text-right font-mono text-xs">{progress}%</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-950/70">
              <div className="h-full rounded-full bg-sky-200 transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export type { ProteinDesignRunStatus };
