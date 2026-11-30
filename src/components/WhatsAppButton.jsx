"use client";

import { useMemo } from "react";

export const WHATSAPP_NUMBER = "919497163573";

export function WhatsAppIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`fill-[#25D366] shrink-0 ${className}`}
    >
      <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.297-4.984-4.344-5.141-4.547-.141-.203-1.219-1.625-1.219-3.109s.766-2.203 1.047-2.516c.281-.313.609-.391.813-.391.203 0 .406 0 .578.016.188.016.438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.016.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.141-.313.297-.141.594.172.297.766 1.266 1.656 2.063 1.141 1.016 2.109 1.328 2.406 1.484.297.156.469.125.641-.078.172-.203.75-.875.953-1.172.203-.297.406-.25.672-.156.266.094 1.719.813 2.016.953.297.156.484.219.563.344.078.125.078.734-.172 1.438z" />
    </svg>
  );
}

export default function WhatsAppButton({ product, categoryTitle, className = "" }) {
  const href = useMemo(() => {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : "https://croche-box.vercel.app";
    const productUrl = `${origin}/products/${product.id}`;
    const formattedPrice =
      typeof product.price === "number"
        ? `₹${product.price.toFixed(2)}`
        : product.price;

    const lines = [
      `Hi Croche Box! I'd like to book / enquire about this piece:`,
      ``,
      `• Item: ${product.name}`,
      categoryTitle ? `• Category: ${categoryTitle}` : null,
      `• Price: ${formattedPrice}`,
      `• Link: ${productUrl}`,
    ].filter((line) => line !== null);

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  }, [product, categoryTitle]);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`min-h-[48px] px-5 py-3 rounded-full border border-[#7D856F] bg-[#EEF1E8] hover:bg-[#DFE5D4] text-[#28231E] text-xs font-semibold tracking-wide inline-flex items-center justify-center gap-2 transition-colors ${className}`}
    >
      <WhatsAppIcon />
      <span>Order / Enquire</span>
    </a>
  );
}
