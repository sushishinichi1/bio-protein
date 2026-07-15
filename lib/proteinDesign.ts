import { z } from "zod";

const fixedResiduesPattern = /^(\d+|\d+\s*-\s*\d+)(\s*,\s*(\d+|\d+\s*-\s*\d+))*$/;
const pdbIdSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[0-9][A-Z0-9]{3}$/, "Enter a valid 4-character PDB ID, for example 1QYS");
const chainIdSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{1,2}$/, "Use a short alphanumeric chain ID");

export const proteinDesignSchema = z.object({
  chainId: chainIdSchema,
  fixedResidues: z
    .string()
    .trim()
    .refine((value) => value === "" || fixedResiduesPattern.test(value), {
      message: "Use residue numbers or ranges, for example 12, 25-28, 44",
    }),
  pdbId: pdbIdSchema,
  sequenceCount: z.coerce.number().int().min(1, "Generate at least 1 sequence").max(64, "Generate 64 or fewer sequences"),
  temperature: z.coerce.number().min(0.05, "Minimum temperature is 0.05").max(1, "Maximum temperature is 1.0"),
});

export type ProteinDesignInput = z.infer<typeof proteinDesignSchema>;

export const proteinDesignJobRequestSchema = z.object({
  chainIds: z.array(chainIdSchema).min(1, "Select at least one chain").max(4, "Use 4 or fewer chains"),
  fixedPositions: z.array(z.number().int().min(1).max(99999)).max(512, "Use 512 or fewer fixed positions"),
  numberOfSequences: z.coerce.number().int().min(1, "Generate at least 1 sequence").max(64, "Generate 64 or fewer sequences"),
  pdbId: pdbIdSchema,
  samplingTemperature: z.coerce.number().min(0.05, "Minimum temperature is 0.05").max(1, "Maximum temperature is 1.0"),
});

export type ProteinDesignJobRequest = z.infer<typeof proteinDesignJobRequestSchema>;

export type ProteinDesignSequence = {
  id: string;
  score: number;
  sequence: string;
  sequenceIdentity: number;
};

export type ProteinDesignJobStatus = "queued" | "running" | "completed" | "failed";

export type ProteinDesignJobCreateResponse = {
  jobId: string;
  status: "queued";
};

export type ProteinDesignJobStatusResponse =
  | {
      error?: string;
      jobId: string;
      progress: number;
      status: "queued" | "running" | "failed";
    }
  | {
      jobId: string;
      progress: 100;
      sequences: ProteinDesignSequence[];
      source: {
        chainIds: string[];
        pdbId: string;
      };
      status: "completed";
    };

const AMINO_ACIDS = "ACDEFGHIKLMNPQRSTVWY";

export function createMockProteinDesignResults(input: ProteinDesignJobRequest): ProteinDesignSequence[] {
  return Array.from({ length: input.numberOfSequences }, (_, index) => {
    const seed = `${input.pdbId}:${input.chainIds.join("")}:${input.samplingTemperature}:${input.fixedPositions.join("-")}:${index}`;
    const sequence = createMockSequence(seed, index);
    const temperaturePenalty = input.samplingTemperature * 0.28;
    const score = 1.1 + index * 0.06 + temperaturePenalty;
    const sequenceIdentity = Math.max(0.28, 0.72 - input.samplingTemperature * 0.2 - index * 0.004);

    return {
      id: `design_${String(index + 1).padStart(3, "0")}`,
      score,
      sequence,
      sequenceIdentity,
    };
  });
}

export function toProteinDesignJobRequest(input: ProteinDesignInput): ProteinDesignJobRequest {
  return {
    chainIds: [input.chainId],
    fixedPositions: parseFixedResidues(input.fixedResidues),
    numberOfSequences: input.sequenceCount,
    pdbId: input.pdbId,
    samplingTemperature: input.temperature,
  };
}

export function parseFixedResidues(value: string): number[] {
  const trimmed = value.trim();
  if (!trimmed) return [];

  const positions = new Set<number>();

  for (const part of trimmed.split(",")) {
    const [startText, endText] = part.split("-").map((item) => item.trim());
    const start = Number(startText);
    const end = Number(endText ?? startText);

    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start) continue;

    for (let position = start; position <= end; position += 1) {
      positions.add(position);
    }
  }

  return [...positions].sort((left, right) => left - right);
}

function createMockSequence(seed: string, index: number) {
  const length = 74 + (hashString(seed) % 22);

  return Array.from({ length }, (_, position) => {
    const nextIndex = (hashString(`${seed}:${position}`) + index + position * 7) % AMINO_ACIDS.length;
    return AMINO_ACIDS[nextIndex];
  }).join("");
}

function hashString(value: string) {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }

  return hash;
}
