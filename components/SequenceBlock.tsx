type SequenceBlockProps = {
  highlight?: boolean;
  label: string;
  value: string;
};

export function SequenceBlock({ highlight = false, label, value }: SequenceBlockProps) {
  return (
    <section>
      <h2 className="mb-1.5 text-xs font-medium text-neutral-300 sm:text-sm">{label}</h2>
      <p
        className={`min-h-10 overflow-x-auto rounded-md border p-2.5 font-mono text-xs leading-5 sm:text-sm ${
          highlight
            ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-100"
            : "border-neutral-800 bg-neutral-950 text-neutral-200"
        }`}
      >
        {value || "有効な配列がありません"}
      </p>
    </section>
  );
}
