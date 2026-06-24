import type { Metadata } from "next";
import { PredictionEngines } from "@/components/PredictionEngines";

export const metadata: Metadata = {
  title: "次世代構造予測モデル | Bio Protein Card",
  description: "AlphaFold 3、Protenix、HelixFold3の比較と予測入力プレビュー",
};

export default function PredictionPage() {
  return (
    <main className="bg-neutral-950 px-3 py-6 text-neutral-100 sm:px-5 lg:px-6">
      <div className="mx-auto w-full max-w-7xl">
        <PredictionEngines />
      </div>
    </main>
  );
}
