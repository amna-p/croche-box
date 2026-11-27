"use client";

import { useState } from "react";
import Image from "next/image";
import { X, Check, Heart, ShieldCheck, Sparkles, ShoppingBag } from "lucide-react";

export default function ProductQuickView({ product, onClose, onAddToCart }) {
  if (!product) return null;

  const [selectedShade, setSelectedShade] = useState(
    product.shade || "Butter Cream"
  );
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  const shades = [
    { name: "Butter Cream", hex: "#F6ECC4" },
    { name: "Vanilla Linen", hex: "#FAF5E4" },
    { name: "Pistachio Sage", hex: "#D6DDC8" },
    { name: "Toasted Honey", hex: "#E9CA96" },
  ];

  const handleAdd = () => {
    onAddToCart({
      ...product,
      shade: selectedShade,
      quantity,
    });
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C2621]/45 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-[#FCFAF5] rounded-[2.5rem] p-6 sm:p-8 border border-[#E8DFC9] shadow-2xl overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close product view"
          className="absolute top-5 right-5 z-10 w-9 h-9 rounded-full bg-[#F2EBDC] hover:bg-[#E7DFC9] text-[#554E43] flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-center">
          {/* Image */}
          <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden bg-[#ECE4CF] border border-[#E5DAC1]">
            <Image
              src={product.image || "/images/product-hero.jpg"}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 400px"
            />
            {product.badge && (
              <div className="absolute top-4 left-4 glass-pill px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-wider text-[#4E473C]">
                {product.badge}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col justify-between space-y-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#7E876F]">
                Artisan Hand-Loop
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-[#28231E] mt-1 font-medium">
                {product.name}
              </h3>
              <p className="text-lg font-semibold text-[#2C2621] mt-2">
                ${typeof product.price === "number" ? product.price.toFixed(2) : product.price}
              </p>
              <p className="text-xs sm:text-sm text-[#736B5E] leading-relaxed mt-3">
                {product.description ||
                  "Thoughtfully looped with 100% natural highland fleece and finished with organic plant dyes for an exceptionally soft, tactile hand-feel."}
              </p>
            </div>

            {/* Color selector */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#5C5549] block mb-2">
                Select Shade:{" "}
                <span className="font-normal text-[#7E7769]">
                  {selectedShade}
                </span>
              </label>
              <div className="flex items-center gap-2.5">
                {shades.map((s) => (
                  <button
                    key={s.name}
                    onClick={() => setSelectedShade(s.name)}
                    className={`w-7 h-7 rounded-full border border-black/15 transition-all ${
                      selectedShade === s.name
                        ? "ring-2 ring-[#7B846E] ring-offset-2 ring-offset-[#FCFAF5] scale-105"
                        : "hover:scale-105 opacity-85 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: s.hex }}
                    aria-label={`Select shade ${s.name}`}
                  />
                ))}
              </div>
            </div>

            {/* Sustainability bullet */}
            <div className="bg-[#FAF5E6] rounded-xl p-3 border border-[#ECE2CA] flex items-center gap-2.5 text-xs text-[#6F685B]">
              <Sparkles className="w-4 h-4 text-[#7E876F] shrink-0" />
              <span>
                Zero plastic · Packaged in compostable mulberry fiber
              </span>
            </div>

            {/* Action Button */}
            <button
              onClick={handleAdd}
              disabled={isAdded}
              className={`w-full py-3.5 rounded-full text-xs font-medium tracking-wide flex items-center justify-center gap-2 transition-all shadow-xs ${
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
          </div>
        </div>
      </div>
    </div>
  );
}
