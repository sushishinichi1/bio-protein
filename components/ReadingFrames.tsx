import { getReadingFrames } from "@/lib/readingFrames";

type ReadingFramesProps = {
  dna: string;
};

export function ReadingFrames({ dna }: ReadingFramesProps) {
  const frames = getReadingFrames(dna);

  return (
    <section>
      <h2 className="mb-1.5 text-xs font-medium text-neutral-300 sm:text-sm">
        Reading Frames
      </h2>
      <div className="grid gap-1.5">
        {frames.map((frame) => (
          <article
            className="rounded-md border border-violet-400/25 bg-violet-400/10 p-2"
            key={frame.frame}
          >
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
              <h3 className="font-semibold text-violet-100">Frame {frame.frame}</h3>
              <p className="shrink-0 text-neutral-400">offset {frame.offset}</p>
            </div>
            <div className="space-y-1 text-xs">
              <FrameLine label="Codons" value={frame.codons.join(" ") || "-"} />
              <FrameLine label="Protein" value={frame.protein || "-"} highlight />
              <FrameLine
                label="Remainder Bases"
                value={frame.remainder ? `${frame.remainder} (${frame.remainder.length})` : "0"}
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function FrameLine({
  highlight = false,
  label,
  value,
}: {
  highlight?: boolean;
  label: string;
  value: string;
}) {
  return (
    <div className="grid gap-1">
      <span className="text-[11px] font-medium text-neutral-400">{label}</span>
      <p
        className={`overflow-x-auto whitespace-nowrap rounded border border-violet-300/15 bg-neutral-950/80 px-2 py-1 font-mono leading-5 ${
          highlight ? "font-semibold text-emerald-100" : "text-neutral-200"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
