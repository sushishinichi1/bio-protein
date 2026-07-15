import assert from "node:assert/strict";

const baseUrl = process.env.PROTEIN_DESIGN_API_BASE_URL ?? "http://127.0.0.1:3000";

async function main() {
  console.log(`Testing Protein Design API at ${baseUrl}`);

  const invalidCreate = await fetchWithTimeout(`${baseUrl}/api/protein-design/jobs`, {
    body: JSON.stringify({
      chainIds: ["A"],
      fixedPositions: [],
      numberOfSequences: 999,
      pdbId: "not-a-path",
      samplingTemperature: 0.1,
    }),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });
  assert.equal(invalidCreate.status, 400);
  console.log("invalid POST: ok");

  const create = await fetchWithTimeout(`${baseUrl}/api/protein-design/jobs`, {
    body: JSON.stringify({
      chainIds: ["A"],
      fixedPositions: [15, 23, 43, 87],
      numberOfSequences: 2,
      pdbId: "1QYS",
      samplingTemperature: 0.1,
    }),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });
  assert.equal(create.status, 202);

  const created = await create.json();
  assert.match(created.jobId, /^job_[a-f0-9]{12}$/);
  assert.equal(created.status, "queued");
  console.log(`created job: ${created.jobId}`);

  const invalidJobId = await fetchWithTimeout(`${baseUrl}/api/protein-design/jobs/not-a-job`);
  assert.equal(invalidJobId.status, 400);
  console.log("invalid job id: ok");

  const missingJob = await fetchWithTimeout(`${baseUrl}/api/protein-design/jobs/job_000000000000`);
  assert.equal(missingJob.status, 404);
  console.log("missing job: ok");

  const completed = await pollUntilCompleted(created.jobId);
  assert.equal(completed.status, "completed");
  assert.equal(completed.progress, 100);
  assert.equal(completed.source.pdbId, "1QYS");
  assert.deepEqual(completed.source.chainIds, ["A"]);
  assert.equal(completed.sequences.length, 2);
  assert.match(completed.sequences[0].id, /^design_\d{3}$/);
  assert.equal(typeof completed.sequences[0].sequence, "string");
  assert.equal(typeof completed.sequences[0].score, "number");
  assert.equal(typeof completed.sequences[0].sequenceIdentity, "number");
  console.log("completed job: ok");
}

async function pollUntilCompleted(jobId) {
  const deadline = Date.now() + 6000;

  while (Date.now() < deadline) {
    const response = await fetchWithTimeout(`${baseUrl}/api/protein-design/jobs/${jobId}`);
    assert.equal(response.status, 200);

    const body = await response.json();
    assert.match(body.status, /^(queued|running|completed)$/);

    if (body.status === "completed") return body;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(`Timed out waiting for ${jobId} to complete.`);
}

async function fetchWithTimeout(url, init = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

await main();
