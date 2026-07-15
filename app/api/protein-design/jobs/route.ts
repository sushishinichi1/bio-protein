import { proteinDesignJobRequestSchema, type ProteinDesignJobCreateResponse } from "@/lib/proteinDesign";
import { createProteinDesignJob } from "@/lib/proteinDesignJobs";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return json({ error: "Request body must be valid JSON." }, 400);
  }

  const parsed = proteinDesignJobRequestSchema.safeParse(body);

  if (!parsed.success) {
    return json(
      {
        error: "Invalid protein design job request.",
        issues: parsed.error.flatten().fieldErrors,
      },
      400,
    );
  }

  const job = createProteinDesignJob(parsed.data);
  const response: ProteinDesignJobCreateResponse = {
    jobId: job.jobId,
    status: "queued",
  };

  return json(response, 202);
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    headers: { "Content-Type": "application/json" },
    status,
  });
}
