export type BinderClassification = "antibody" | "ligand" | "peptide" | "protein complex" | "structure";

export type KnownBinderStructure = {
  chainCount: number;
  classification: BinderClassification;
  experimentalMethod: string;
  nonPolymerEntityCount: number;
  pdbId: string;
  polymerEntityCount: number;
  resolution: number | null;
  title: string;
};

type RcsbSearchResponse = {
  result_set?: Array<{ identifier?: string }>;
};

type RcsbEntryResponse = {
  rcsb_entry_info?: {
    deposited_nonpolymer_entity_instance_count?: number;
    deposited_polymer_entity_instance_count?: number;
    experimental_method?: string;
    experimental_method_count?: number;
    nonpolymer_entity_count?: number;
    polymer_entity_count?: number;
    polymer_entity_count_protein?: number;
    resolution_combined?: number[];
  };
  struct?: {
    title?: string;
  };
};

const MAX_BINDER_STRUCTURES = 8;

export async function fetchKnownBinderStructures(accession: string, signal?: AbortSignal): Promise<KnownBinderStructure[]> {
  const pdbIds = await searchPdbIdsByUniProtAccession(accession, signal);
  const entries = await Promise.all(pdbIds.slice(0, MAX_BINDER_STRUCTURES).map((pdbId) => fetchRcsbEntry(pdbId, signal)));

  return entries.filter((entry): entry is KnownBinderStructure => Boolean(entry));
}

async function searchPdbIdsByUniProtAccession(accession: string, signal?: AbortSignal) {
  const response = await fetch("https://search.rcsb.org/rcsbsearch/v2/query", {
    body: JSON.stringify({
      query: {
        parameters: {
          attribute: "rcsb_polymer_entity_container_identifiers.reference_sequence_identifiers.database_accession",
          operator: "exact_match",
          value: accession,
        },
        service: "text",
        type: "terminal",
      },
      request_options: {
        paginate: {
          rows: MAX_BINDER_STRUCTURES,
          start: 0,
        },
      },
      return_type: "entry",
    }),
    headers: {
      "Content-Type": "application/json",
    },
    method: "POST",
    signal,
  });

  if (response.status === 404) return [];
  if (!response.ok) throw new Error(`RCSB search failed: ${response.status}`);

  const data = (await response.json()) as RcsbSearchResponse;
  const pdbIds = data.result_set
    ?.map((item) => item.identifier?.trim().toUpperCase())
    .filter((identifier): identifier is string => Boolean(identifier)) ?? [];

  return Array.from(new Set(pdbIds));
}

async function fetchRcsbEntry(pdbId: string, signal?: AbortSignal): Promise<KnownBinderStructure | null> {
  const response = await fetch(`https://data.rcsb.org/rest/v1/core/entry/${encodeURIComponent(pdbId)}`, { signal });
  if (!response.ok) return null;

  const data = (await response.json()) as RcsbEntryResponse;
  const info = data.rcsb_entry_info;
  const chainCount = info?.deposited_polymer_entity_instance_count ?? info?.polymer_entity_count ?? 0;
  const title = data.struct?.title ?? "構造名を取得できませんでした";

  return {
    chainCount,
    classification: classifyBinderStructure(title, info),
    experimentalMethod: info?.experimental_method ?? "不明",
    nonPolymerEntityCount: info?.nonpolymer_entity_count ?? info?.deposited_nonpolymer_entity_instance_count ?? 0,
    pdbId,
    polymerEntityCount: info?.polymer_entity_count ?? 0,
    resolution: info?.resolution_combined?.[0] ?? null,
    title,
  };
}

function classifyBinderStructure(title: string, info?: RcsbEntryResponse["rcsb_entry_info"]): BinderClassification {
  const normalizedTitle = title.toLowerCase();
  if (/\b(fab|antibody|nanobody|immunoglobulin|single-chain variable)\b/.test(normalizedTitle)) return "antibody";
  if (/\b(peptide|fragment)\b/.test(normalizedTitle)) return "peptide";
  if ((info?.deposited_nonpolymer_entity_instance_count ?? 0) > 0) return "ligand";
  if ((info?.polymer_entity_count_protein ?? 0) > 1 || (info?.deposited_polymer_entity_instance_count ?? 0) > 1) return "protein complex";
  return "structure";
}
