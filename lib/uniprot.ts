export type UniProtEntry = {
  accession: string;
  functionText: string;
  geneName: string;
  organism: string;
  proteinName: string;
  sequence: string;
  sequenceLength: number;
};

type UniProtApiResponse = {
  comments?: Array<{
    commentType?: string;
    texts?: Array<{
      value?: string;
    }>;
  }>;
  genes?: Array<{
    geneName?: {
      value?: string;
    };
  }>;
  organism?: {
    scientificName?: string;
  };
  primaryAccession?: string;
  proteinDescription?: {
    recommendedName?: {
      fullName?: {
        value?: string;
      };
    };
  };
  sequence?: {
    length?: number;
    value?: string;
  };
};

export async function fetchUniProtEntry(accession: string): Promise<UniProtEntry> {
  const trimmedAccession = accession.trim();

  if (!trimmedAccession) {
    throw new Error("UniProt accessionを入力してください。");
  }

  const response = await fetch(
    `https://rest.uniprot.org/uniprotkb/${encodeURIComponent(trimmedAccession)}.json`,
  );

  if (!response.ok) {
    throw new Error("UniProt情報を取得できませんでした。IDを確認してください。");
  }

  const data = (await response.json()) as UniProtApiResponse;
  const functionComment = data.comments?.find((comment) => comment.commentType === "FUNCTION");
  const functionText =
    functionComment?.texts
      ?.map((text) => text.value)
      .filter((value): value is string => Boolean(value))
      .join(" ") || "機能情報がありません";

  return {
    accession: data.primaryAccession ?? trimmedAccession.toUpperCase(),
    functionText,
    geneName: data.genes?.[0]?.geneName?.value ?? "-",
    organism: data.organism?.scientificName ?? "-",
    proteinName: data.proteinDescription?.recommendedName?.fullName?.value ?? "-",
    sequence: data.sequence?.value ?? "",
    sequenceLength: data.sequence?.length ?? data.sequence?.value?.length ?? 0,
  };
}
