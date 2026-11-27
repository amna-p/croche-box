import { Suspense } from "react";
import CatalogPageView from "@/components/CatalogPageView";

export const metadata = {
  title: "Catalog | Croche Box",
  description:
    "Explore all hand-finished crochet pieces in soothing cream and pastel butter tones.",
};

export default function CatalogPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF7EE]" />}>
      <CatalogPageView />
    </Suspense>
  );
}
