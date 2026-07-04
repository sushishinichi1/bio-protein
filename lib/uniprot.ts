export type UniProtEntry = {
  accession: string;
  functionLanguage: "ja" | "en";
  functionText: string;
  geneName: string;
  organism: string;
  proteinName: string;
  sequence: string;
  sequenceLength: number;
};

const functionTranslationMap: Record<string, string> = {
  "Involved in oxygen transport from the lung to the various peripheral tissues":
    "肺から全身の末梢組織へ酸素を運ぶ働きに関与します。",
};

type UniProtApiResponse = {
  comments?: Array<{ commentType?: string; texts?: Array<{ value?: string }> }>;
  genes?: Array<{ geneName?: { value?: string } }>;
  organism?: { scientificName?: string };
  primaryAccession?: string;
  proteinDescription?: { recommendedName?: { fullName?: { value?: string } } };
  sequence?: { length?: number; value?: string };
};

export async function fetchUniProtEntry(accession: string): Promise<UniProtEntry> {
  const trimmedAccession = accession.trim();
  if (!trimmedAccession) throw new Error("UniProt accessionを入力してください。");

  const response = await fetch(`https://rest.uniprot.org/uniprotkb/${encodeURIComponent(trimmedAccession)}.json`);
  if (!response.ok) throw new Error("UniProt情報を取得できませんでした。accessionを確認してください。");

  const data = (await response.json()) as UniProtApiResponse;
  const functionComment = data.comments?.find((comment) => comment.commentType === "FUNCTION");
  const originalFunctionText = functionComment?.texts
    ?.map((item) => item.value)
    .filter((value): value is string => Boolean(value))
    .join(" ");
  const translationKey = originalFunctionText?.replace(/[.!]$/, "");
  const translatedFunctionText = translationKey ? functionTranslationMap[translationKey] : undefined;
  const functionText = translatedFunctionText ?? originalFunctionText ?? "機能情報は登録されていません。";

  return {
    accession: data.primaryAccession ?? trimmedAccession.toUpperCase(),
    functionLanguage: translatedFunctionText || !originalFunctionText ? "ja" : "en",
    functionText,
    geneName: data.genes?.[0]?.geneName?.value ?? "-",
    organism: data.organism?.scientificName ?? "-",
    proteinName: data.proteinDescription?.recommendedName?.fullName?.value ?? "-",
    sequence: data.sequence?.value ?? "",
    sequenceLength: data.sequence?.length ?? data.sequence?.value?.length ?? 0,
  };
}
