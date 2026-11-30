"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  DEFAULT_RETURN_PATH,
  readRememberedReturnPath,
  rememberReturnPath,
  sanitizeReturnPath,
} from "@/lib/product-navigation";

export function BackLink({ href = DEFAULT_RETURN_PATH, label }) {
  const destination = sanitizeReturnPath(href);
  const text =
    label ||
    (destination.startsWith("/catalog") ? "Back to Catalog" : "Back to Home");

  return (
    <Link
      href={destination}
      className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6B6457] hover:text-[#28231E] transition-colors"
    >
      <ArrowLeft className="w-3.5 h-3.5" />
      <span>{text}</span>
    </Link>
  );
}

export default function ProductBackLink() {
  const searchParams = useSearchParams();
  const fromParam = searchParams.get("from");

  // This component only renders on the client (it's behind a Suspense boundary
  // on a prerendered page), so reading storage here can't cause a hydration
  // mismatch. An explicit `from` always wins; otherwise keep the origin of the
  // first product in the chain (e.g. after "You Might Also Like" clicks).
  const destination = fromParam
    ? sanitizeReturnPath(fromParam)
    : readRememberedReturnPath();

  useEffect(() => {
    rememberReturnPath(destination);
  }, [destination]);

  return <BackLink href={destination} />;
}
