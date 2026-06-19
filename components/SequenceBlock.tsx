type SequenceBlockProps = {
  highlight?: boolean;
  label: string;
  value: string;
};

export function SequenceBlock({ highlight = false, label, value }: SequenceBlockProps) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-medium text-neutral-300">{label}</h2>
      <p
        className={`min-h-12 overflow-x-auto rounded-md border p-3 font-mono text-sm leading-6 ${
          highlight
            ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
            : "border-neutral-800 bg-neutral-950 text-neutral-200"
        }`}
      >
        {value || "No valid sequence"}
      </p>
    </section>
  );
}
