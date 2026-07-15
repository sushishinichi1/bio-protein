"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ProteinDesignForm, type ProteinDesignFormValues } from "@/components/ProteinDesignForm";
import { ProteinDesignResults } from "@/components/ProteinDesignResults";
import { ProteinDesignStatus, type ProteinDesignRunStatus } from "@/components/ProteinDesignStatus";
import {
  proteinDesignSchema,
  toProteinDesignJobRequest,
  type ProteinDesignInput,
  type ProteinDesignJobCreateResponse,
  type ProteinDesignJobStatusResponse,
  type ProteinDesignSequence,
} from "@/lib/proteinDesign";

const INITIAL_VALUES: ProteinDesignFormValues = {
  chainId: "A",
  fixedResidues: "",
  pdbId: "",
  sequenceCount: "7",
  temperature: "0.2",
};

const TOP7_SAMPLE: ProteinDesignFormValues = {
  chainId: "A",
  fixedResidues: "15, 23, 43, 87",
  pdbId: "1QYS",
  sequenceCount: "7",
  temperature: "0.15",
};

export function ProteinDesignStudio() {
  const [values, setValues] = useState<ProteinDesignFormValues>(INITIAL_VALUES);
  const [status, setStatus] = useState<ProteinDesignRunStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [jobId, setJobId] = useState("");
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<ProteinDesignSequence[]>([]);
  const abortControllerRef = useRef<AbortController | null>(null);
  const pollTimeoutRef = useRef<number | null>(null);

  const errors = useMemo(() => {
    if (status !== "error") return {};
    const parsed = proteinDesignSchema.safeParse(values);
    if (parsed.success) return {};

    return Object.fromEntries(
      Object.entries(parsed.error.flatten().fieldErrors).map(([key, messages]) => [key, messages?.[0] ?? "Invalid value"]),
    );
  }, [status, values]);

  function handleLoadSample() {
    stopPolling(true);
    setValues(TOP7_SAMPLE);
    setStatus("idle");
    setErrorMessage("");
    setJobId("");
    setProgress(0);
    setResults([]);
  }

  function handleInvalid() {
    stopPolling(true);
    setStatus("error");
    setErrorMessage("Input validation failed. Check highlighted fields and try again.");
    setJobId("");
    setProgress(0);
    setResults([]);
  }

  async function handleSubmit(input: ProteinDesignInput) {
    if (status === "queued" || status === "running") return;

    const parsed = proteinDesignSchema.safeParse(input);

    if (!parsed.success) {
      handleInvalid();
      return;
    }

    stopPolling(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStatus("queued");
    setErrorMessage("");
    setJobId("");
    setProgress(0);
    setResults([]);

    try {
      const createResponse = await fetch("/api/protein-design/jobs", {
        body: JSON.stringify(toProteinDesignJobRequest(parsed.data)),
        headers: { "Content-Type": "application/json" },
        method: "POST",
        signal: controller.signal,
      });

      if (!createResponse.ok) {
        throw new Error(await readApiError(createResponse));
      }

      const created = (await createResponse.json()) as ProteinDesignJobCreateResponse;

      if (controller.signal.aborted) return;

      setJobId(created.jobId);
      setStatus("queued");
      setProgress(0);
      void pollJob(created.jobId, controller);
    } catch (caughtError) {
      if (isAbortError(caughtError)) return;

      stopPolling(false);
      setStatus("error");
      setErrorMessage(caughtError instanceof Error ? caughtError.message : "Protein design job could not be created.");
    }
  }

  async function pollJob(nextJobId: string, controller: AbortController) {
    try {
      const response = await fetch(`/api/protein-design/jobs/${nextJobId}`, {
        cache: "no-store",
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      const job = (await response.json()) as ProteinDesignJobStatusResponse;

      if (controller.signal.aborted) return;

      setProgress(job.progress);

      if (job.status === "queued") {
        setStatus("queued");
        schedulePoll(nextJobId, controller);
        return;
      }

      if (job.status === "running") {
        setStatus("running");
        schedulePoll(nextJobId, controller);
        return;
      }

      if (job.status === "completed") {
        stopPolling(false);
        setProgress(100);
        setResults(job.sequences);
        setStatus("success");
        return;
      }

      stopPolling(false);
      setStatus("error");
      setErrorMessage(job.error || "Protein design job failed.");
    } catch (caughtError) {
      if (isAbortError(caughtError)) return;

      stopPolling(false);
      setStatus("error");
      setErrorMessage(caughtError instanceof Error ? caughtError.message : "Protein design job status could not be loaded.");
    }
  }

  function schedulePoll(nextJobId: string, controller: AbortController) {
    if (pollTimeoutRef.current) window.clearTimeout(pollTimeoutRef.current);
    pollTimeoutRef.current = window.setTimeout(() => {
      void pollJob(nextJobId, controller);
    }, 1000);
  }

  function stopPolling(abortRequest: boolean) {
    if (pollTimeoutRef.current) {
      window.clearTimeout(pollTimeoutRef.current);
      pollTimeoutRef.current = null;
    }

    if (abortRequest) abortControllerRef.current?.abort();
    abortControllerRef.current = null;
  }

  useEffect(() => {
    return () => {
      stopPolling(true);
    };
  }, []);

  return (
    <div className="grid gap-4">
      <ProteinDesignForm
        errors={errors}
        isRunning={status === "queued" || status === "running"}
        onChange={setValues}
        onInvalid={handleInvalid}
        onLoadSample={handleLoadSample}
        onSubmit={handleSubmit}
        values={values}
      />
      <ProteinDesignStatus errorMessage={errorMessage} jobId={jobId} progress={progress} status={status} />
      <ProteinDesignResults results={results} />
    </div>
  );
}

async function readApiError(response: Response) {
  try {
    const body = (await response.json()) as { error?: string };
    return body.error || `API request failed with status ${response.status}.`;
  } catch {
    return `API request failed with status ${response.status}.`;
  }
}

function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === "AbortError";
}
