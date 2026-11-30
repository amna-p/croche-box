"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Check,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import WhatsAppButton from "@/components/WhatsAppButton";
import {
  HOME_CATALOG_PATH,
  productHref,
  rememberScroll,
} from "@/lib/product-navigation";

export default function ProductQuickView({
  product,
  onClose,
  onAddToCart,
  returnPath = HOME_CATALOG_PATH,
}) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [prevProductId, setPrevProductId] = useState(product?.id);
  const [quantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  if (product?.id !== prevProductId) {
    setPrevProductId(product?.id);
    setActiveImageIdx(0);
  }

  if (!product) return null;

  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image || "/images/product-hero.jpg"];

  const safeIdx = activeImageIdx < images.length ? activeImageIdx : 0;

  const handleAdd = () => {
    onAddToCart({
      ...product,
      image: images[0],
      quantity,
    });
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      onClose();
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C2621]/45 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl max-h-[92dvh] overflow-y-auto bg-[#FCFAF5] rounded-[2.5rem] p-6 sm:p-8 border border-[#E8DFC9] shadow-2xl">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product view"
          className="absolute top-5 right-5 z-10 w-9 h-9 rounded-full bg-[#F2EBDC] hover:bg-[#E7DFC9] text-[#554E43] flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-start">
          {/* Flipkart-style Gallery: Main Image + Thumbnails */}
          <div className="space-y-3">
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#ECE4CF] border border-[#E5DAC1]">
              <Image
                src={images[safeIdx]}
                alt={`${product.name} — view ${safeIdx + 1}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 400px"
              />
              {product.badge && (
                <div className="absolute top-4 left-4 glass-pill px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-wider text-[#4E473C]">
                  {product.badge}
                </div>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setActiveImageIdx(
                        (safeIdx - 1 + images.length) % images.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full glass-pill text-[#2C2621] flex items-center justify-center shadow-xs hover:scale-105 transition-transform"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setActiveImageIdx((safeIdx + 1) % images.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full glass-pill text-[#2C2621] flex items-center justify-center shadow-xs hover:scale-105 transition-transform"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-3 right-3 glass-pill px-2.5 py-0.5 rounded-full text-[11px] font-medium text-[#4E473C] tabular-nums">
                    {safeIdx + 1} / {images.length}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnail Strip */}
            {images.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {images.map((imgSrc, idx) => (
                  <button
                    key={`${imgSrc}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    onMouseEnter={() => setActiveImageIdx(idx)}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                    aria-current={safeIdx === idx ? "true" : undefined}
                    className={`relative w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-[#ECE4CF] border transition-all ${
                      safeIdx === idx
                        ? "border-[#7B846E] ring-2 ring-[#7B846E]/60"
                        : "border-[#E5DAC1] opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={imgSrc}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col justify-between space-y-6 pt-1">
            <div>
              <h3 className="font-serif text-2xl sm:text-3xl text-[#28231E] font-medium">
                {product.name}
              </h3>
              <p className="text-lg font-semibold text-[#2C2621] mt-2">
                ₹
                {typeof product.price === "number"
                  ? product.price.toFixed(2)
                  : product.price}
              </p>
              <p className="text-xs sm:text-sm text-[#736B5E] leading-relaxed mt-3">
                {product.description ||
                  "Thoughtfully looped with 100% natural highland fleece and finished with organic plant dyes for an exceptionally soft, tactile hand-feel."}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={isAdded}
                  className={`flex-1 min-h-[48px] px-5 py-3 rounded-full text-xs font-medium tracking-wide flex items-center justify-center gap-2 transition-all shadow-xs ${
                    isAdded
                      ? "bg-[#6D775E] text-[#FAF7EE]"
                      : "bg-[#27231E] hover:bg-[#3D3832] text-[#FAF7EE]"
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added to Your Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>Add to Bag</span>
                    </>
                  )}
                </button>

                <WhatsAppButton product={product} className="flex-1" />
              </div>

              <Link
                href={productHref(product.id, returnPath)}
                onClick={() => {
                  rememberScroll(returnPath);
                  onClose();
                }}
                className="w-full py-2 text-xs font-medium text-[#6B6457] hover:text-[#28231E] inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Open full product page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
