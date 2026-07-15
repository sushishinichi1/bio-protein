import { getProteinDesignJobResponse } from "@/lib/proteinDesignJobs";

export async function GET(_request: Request, context: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await context.params;

  if (!/^job_[a-f0-9]{12}$/.test(jobId)) {
    return json({ error: "Invalid job id." }, 400);
  }

  const job = getProteinDesignJobResponse(jobId);

  if (!job) {
    return json({ error: "Protein design job was not found." }, 404);
  }

  return json(job);
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    headers: { "Content-Type": "application/json" },
    status,
  });
}
