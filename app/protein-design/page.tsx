import type { Metadata } from "next";
import { ProteinDesignStudio } from "@/components/ProteinDesignStudio";

export const metadata: Metadata = {
  title: "Protein Design | Bio Protein Card",
  description: "ProteinMPNN style mock design form for PDB chain redesign.",
};

export default function ProteinDesignPage() {
  return (
    <main className="min-h-screen bg-neutral-950 px-3 py-6 text-neutral-100 sm:px-5 lg:px-6">
      <div className="mx-auto w-full max-w-7xl">
        <ProteinDesignStudio />
      </div>
    </main>
  );
}
