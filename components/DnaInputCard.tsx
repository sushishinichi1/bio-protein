type DnaInputCardProps = {
  input: string;
  onInputChange: (input: string) => void;
};

export function DnaInputCard({ input, onInputChange }: DnaInputCardProps) {
  return (
    <label className="flex min-h-[22rem] flex-col rounded-lg border border-neutral-800 bg-neutral-900/70 p-4 shadow-2xl shadow-black/30">
      <span className="mb-3 text-sm font-medium text-neutral-300">DNA / FASTA 入力</span>
      <textarea
        className="min-h-72 flex-1 resize-none rounded-md border border-neutral-800 bg-neutral-950 p-4 font-mono text-sm leading-6 text-emerald-100 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
        spellCheck={false}
        value={input}
        onChange={(event) => onInputChange(event.target.value)}
        aria-label="DNAまたはFASTA形式の配列入力"
        placeholder={`DNA配列またはFASTA形式の配列を貼り付けてください。

例：
>sample_gene
ATGGCCATTGTA
ATGGGCCGCTGA
AAGGGTGCCCGATAG`}
      />
    </label>
  );
}
