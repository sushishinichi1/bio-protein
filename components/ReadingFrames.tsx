import { getReadingFrames } from "@/lib/readingFrames";

type ReadingFramesProps = {
  dna: string;
};

export function ReadingFrames({ dna }: ReadingFramesProps) {
  const frames = getReadingFrames(dna);

  return (
    <section>
      <h2 className="mb-1.5 text-xs font-medium text-neutral-300 sm:text-sm">読み枠</h2>
      <div className="grid gap-1.5">
        {frames.map((frame) => (
          <article
            className="rounded-md border border-violet-400/25 bg-violet-400/10 p-2"
            key={frame.frame}
          >
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
              <h3 className="font-semibold text-violet-100">Frame {frame.frame}</h3>
              <p className="shrink-0 text-neutral-400">
                {frame.codonCount} codons / 余り {frame.remainderBases} bp
              </p>
            </div>
            <div className="space-y-1">
              <p className="overflow-x-auto whitespace-nowrap rounded border border-violet-300/15 bg-neutral-950/80 px-2 py-1 font-mono text-xs leading-5 text-neutral-200">
                {frame.codons.join(" ") || "-"}
              </p>
              <p className="overflow-x-auto whitespace-nowrap rounded border border-violet-300/15 bg-neutral-950/80 px-2 py-1 font-mono text-xs font-semibold leading-5 text-emerald-100">
                {frame.protein || "-"}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
