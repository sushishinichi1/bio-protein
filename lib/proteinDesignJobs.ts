import {
  createMockProteinDesignResults,
  type ProteinDesignJobRequest,
  type ProteinDesignJobStatus,
  type ProteinDesignJobStatusResponse,
  type ProteinDesignSequence,
} from "@/lib/proteinDesign";

type ProteinDesignJob = {
  createdAt: number;
  error?: string;
  input: ProteinDesignJobRequest;
  jobId: string;
  progress: number;
  sequences: ProteinDesignSequence[];
  status: ProteinDesignJobStatus;
};

type ProteinDesignJobStore = Map<string, ProteinDesignJob>;

const storeSymbol = Symbol.for("bioProteinCard.proteinDesignJobs");

const globalWithJobs = globalThis as typeof globalThis & {
  [storeSymbol]?: ProteinDesignJobStore;
};

const jobs = globalWithJobs[storeSymbol] ?? new Map<string, ProteinDesignJob>();
globalWithJobs[storeSymbol] = jobs;

export function createProteinDesignJob(input: ProteinDesignJobRequest) {
  const jobId = `job_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
  const job: ProteinDesignJob = {
    createdAt: Date.now(),
    input,
    jobId,
    progress: 0,
    sequences: [],
    status: "queued",
  };

  jobs.set(jobId, job);
  scheduleMockJob(jobId);

  return job;
}

export function getProteinDesignJobResponse(jobId: string): ProteinDesignJobStatusResponse | null {
  const job = jobs.get(jobId);
  if (!job) return null;

  if (job.status === "completed") {
    return {
      jobId: job.jobId,
      progress: 100,
      sequences: job.sequences,
      source: {
        chainIds: job.input.chainIds,
        pdbId: job.input.pdbId,
      },
      status: "completed",
    };
  }

  return {
    error: job.error,
    jobId: job.jobId,
    progress: job.progress,
    status: job.status,
  };
}

export function clearProteinDesignJobsForTests() {
  jobs.clear();
}

function scheduleMockJob(jobId: string) {
  setTimeout(() => {
    const job = jobs.get(jobId);
    if (!job || job.status !== "queued") return;

    job.status = "running";
    job.progress = 35;
  }, 250);

  setTimeout(() => {
    const job = jobs.get(jobId);
    if (!job || job.status !== "running") return;

    job.progress = 70;
  }, 850);

  setTimeout(() => {
    const job = jobs.get(jobId);
    if (!job || job.status === "completed" || job.status === "failed") return;

    try {
      job.sequences = createMockProteinDesignResults(job.input);
      job.status = "completed";
      job.progress = 100;
    } catch {
      job.status = "failed";
      job.error = "Mock ProteinMPNN job failed.";
      job.progress = Math.max(job.progress, 70);
    }
  }, 1500);
}
