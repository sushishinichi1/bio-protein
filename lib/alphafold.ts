export type AlphaFoldEntry = {
  cifUrl?: string;
  entryId?: string;
  modelCreatedDate?: string;
  paeDocUrl?: string;
  paeImageUrl?: string;
  pdbUrl?: string;
};

export type PlddtBandKey = "high" | "medium" | "low" | "veryLow";

export type PlddtBand = {
  colorClass: string;
  description: string;
  key: PlddtBandKey;
  label: string;
  range: string;
};

export type PlddtStats = {
  average: number;
  bands: Record<PlddtBandKey, number>;
  count: number;
  max: number;
  min: number;
};

export type PaeData = {
  matrix: number[][];
  maxPredictedAlignedError: number | null;
};

export type MotionLevel = "low" | "medium" | "high" | "unknown";

export type PlddtMotionSummary = {
  level: MotionLevel;
  lowConfidenceCount: number;
  lowConfidenceRatio: number;
  summary: string;
  veryLowConfidenceCount: number;
  veryLowConfidenceRatio: number;
};

export type PaeMotionSummary = {
  averagePae: number;
  highPaeCellCount: number;
  highPaeRatio: number;
  level: MotionLevel;
  summary: string;
  totalCellCount: number;
};

export const PLDDT_BANDS: PlddtBand[] = [
  {
    colorClass: "bg-blue-500",
    description: "Local structure is usually reliable.",
    key: "high",
    label: "Very high",
    range: "90+",
  },
  {
    colorClass: "bg-sky-300",
    description: "Generally confident, but fine details still need care.",
    key: "medium",
    label: "Confident",
    range: "70-90",
  },
  {
    colorClass: "bg-yellow-300",
    description: "Interpret the local shape cautiously.",
    key: "low",
    label: "Low",
    range: "50-70",
  },
  {
    colorClass: "bg-orange-500",
    description: "Often flexible, disordered, or uncertain.",
    key: "veryLow",
    label: "Very low",
    range: "<50",
  },
];

export function getPlddtBand(value: number): PlddtBand {
  if (value >= 90) return PLDDT_BANDS[0];
  if (value >= 70) return PLDDT_BANDS[1];
  if (value >= 50) return PLDDT_BANDS[2];
  return PLDDT_BANDS[3];
}

export function parsePlddtFromPdb(pdbText: string): PlddtStats | null {
  const residueScores: number[] = [];

  for (const line of pdbText.split(/\r?\n/)) {
    if (!line.startsWith("ATOM")) continue;
    const atomName = line.slice(12, 16).trim();
    if (atomName !== "CA") continue;
    const score = Number.parseFloat(line.slice(60, 66).trim());
    if (Number.isFinite(score)) residueScores.push(score);
  }

  if (residueScores.length === 0) return null;

  const bands: Record<PlddtBandKey, number> = {
    high: 0,
    low: 0,
    medium: 0,
    veryLow: 0,
  };
  let total = 0;
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;

  for (const score of residueScores) {
    bands[getPlddtBand(score).key] += 1;
    total += score;
    min = Math.min(min, score);
    max = Math.max(max, score);
  }

  return {
    average: total / residueScores.length,
    bands,
    count: residueScores.length,
    max,
    min,
  };
}

export function parsePaeData(data: unknown): PaeData | null {
  const candidate = Array.isArray(data) ? data[0] : data;
  if (!candidate || typeof candidate !== "object") return null;

  const record = candidate as {
    max_predicted_aligned_error?: unknown;
    maxPredictedAlignedError?: unknown;
    pae?: unknown;
    predicted_aligned_error?: unknown;
  };
  const matrix = record.predicted_aligned_error ?? record.pae;
  if (!Array.isArray(matrix) || !matrix.every((row) => Array.isArray(row))) return null;

  const normalizedMatrix = matrix
    .map((row) => row.map((value) => Number(value)).filter(Number.isFinite))
    .filter((row) => row.length > 0);
  if (normalizedMatrix.length === 0) return null;

  const rawMax = record.max_predicted_aligned_error ?? record.maxPredictedAlignedError;
  const maxPredictedAlignedError = typeof rawMax === "number" && Number.isFinite(rawMax) ? rawMax : null;

  return {
    matrix: normalizedMatrix,
    maxPredictedAlignedError,
  };
}

export function getMotionLevel(ratio: number, mediumThreshold = 0.1, highThreshold = 0.25): MotionLevel {
  if (!Number.isFinite(ratio)) return "unknown";
  if (ratio >= highThreshold) return "high";
  if (ratio >= mediumThreshold) return "medium";
  return "low";
}

export function summarizePlddtMotion(stats: PlddtStats): PlddtMotionSummary {
  const lowConfidenceCount = stats.bands.low + stats.bands.veryLow;
  const veryLowConfidenceCount = stats.bands.veryLow;
  const lowConfidenceRatio = stats.count === 0 ? 0 : lowConfidenceCount / stats.count;
  const veryLowConfidenceRatio = stats.count === 0 ? 0 : veryLowConfidenceCount / stats.count;
  const level = getMotionLevel(lowConfidenceRatio, 0.12, 0.3);

  return {
    level,
    lowConfidenceCount,
    lowConfidenceRatio,
    summary:
      level === "high" || level === "medium"
        ? "Low-confidence regions may indicate flexible loops or unresolved local structure."
        : "Local structure looks relatively stable overall.",
    veryLowConfidenceCount,
    veryLowConfidenceRatio,
  };
}

export function summarizePaeMotion(data: PaeData): PaeMotionSummary {
  const highPaeThreshold = Math.min(data.maxPredictedAlignedError ?? 15, 15);
  let total = 0;
  let totalCellCount = 0;
  let highPaeCellCount = 0;

  for (const row of data.matrix) {
    for (const value of row) {
      if (!Number.isFinite(value)) continue;
      total += value;
      totalCellCount += 1;
      if (value >= highPaeThreshold) highPaeCellCount += 1;
    }
  }

  const averagePae = totalCellCount === 0 ? 0 : total / totalCellCount;
  const highPaeRatio = totalCellCount === 0 ? 0 : highPaeCellCount / totalCellCount;
  const level = getMotionLevel(highPaeRatio, 0.15, 0.35);

  return {
    averagePae,
    highPaeCellCount,
    highPaeRatio,
    level,
    summary:
      level === "high" || level === "medium"
        ? "Relative domain placement may be uncertain, which can point to alternate conformations."
        : "Relative residue/domain placement looks comparatively stable.",
    totalCellCount,
  };
}
