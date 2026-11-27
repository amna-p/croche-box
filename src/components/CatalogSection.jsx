"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, Check, ArrowUpRight } from "lucide-react";
import catalogData from "@/data/catalog.json";
import categoriesData from "@/data/categories.json";

export const ALL_PRODUCTS = catalogData.items;
const CATEGORY_TITLES = Object.fromEntries(
  categoriesData.items.map((c) => [c.id, c.title])
);

export default function CatalogSection({ onAddToCart }) {
  const [addedId, setAddedId] = useState(null);
  const [cardImageIdx, setCardImageIdx] = useState({});

  const handleQuickAdd = (p, e) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart(p);
    setAddedId(p.id);
    setTimeout(() => setAddedId(null), 1800);
  };

  return (
    <section
      id="catalog"
      className="py-16 sm:py-24 px-4 sm:px-8 md:px-12 max-w-7xl mx-auto border-t border-[#ECE2CB]"
    >
      {/* Catalog Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#7E876F]">
            Hand-Finished Pieces
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif text-[#28231E]">
            Curated Atelier Catalog
          </h2>
          <p className="text-sm text-[#746E62]">
            Tactile everyday companions in soothing cream and pastel butter tones.
          </p>
        </div>

        <Link
          href="/catalog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#544D42] hover:text-[#28231E] transition-colors self-start sm:self-auto"
        >
          <span>View all</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {ALL_PRODUCTS.map((product) => {
          const images =
            Array.isArray(product.images) && product.images.length > 0
              ? product.images
              : [product.image];
          const activeIdx = cardImageIdx[product.id] || 0;
          const activeImage = images[activeIdx] || images[0];

          return (
          <Link
            key={product.id}
            href={`/products/${product.id}`}
            className="group block bg-[#FAF6EC] rounded-[2rem] p-4 sm:p-5 border border-[#ECE2CB] hover:border-[#DACDB0] transition-all duration-300 hover:shadow-md flex flex-col justify-between"
          >
            <div>
              {/* Product Image */}
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#ECE4CF] img-zoom-wrap mb-4">
                <Image
                  src={activeImage}
                  alt={product.name}
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                />

                {/* Badge */}
                {product.badge && (
                  <div className="absolute top-3 left-3 glass-pill px-3 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase text-[#474136]">
                    {product.badge}
                  </div>
                )}

                {/* Multi-image dots */}
                {images.length > 1 && (
                  <div
                    className="absolute bottom-3 left-3 flex items-center gap-1.5 glass-pill px-2.5 py-1.5 rounded-full"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                  >
                    {images.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Preview photo ${idx + 1} of ${product.name}`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setCardImageIdx((prev) => ({
                            ...prev,
                            [product.id]: idx,
                          }));
                        }}
                        className={`h-1.5 rounded-full transition-all ${
                          activeIdx === idx
                            ? "w-4 bg-[#2C2621]"
                            : "w-1.5 bg-[#2C2621]/35 hover:bg-[#2C2621]/65"
                        }`}
                      />
                    ))}
                  </div>
                )}

                {/* Floating Add to Bag Icon */}
                <button
                  onClick={(e) => handleQuickAdd(product, e)}
                  aria-label={`Add ${product.name} to cart`}
                  className={`absolute bottom-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                    addedId === product.id
                      ? "bg-[#717A64] text-[#FAF7EE] scale-105"
                      : "bg-[#FAF7EE]/90 hover:bg-[#FAF7EE] text-[#2C2621] hover:scale-110 shadow-xs"
                  }`}
                >
                  {addedId === product.id ? (
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  ) : (
                    <Plus className="w-4 h-4 stroke-[2]" />
                  )}
                </button>
              </div>

              {/* Category and Title */}
              <span className="text-[11px] uppercase tracking-wider text-[#8A8275] font-medium">
                {CATEGORY_TITLES[product.category] || product.category}
              </span>
              <h3 className="font-serif text-lg text-[#28231E] font-medium group-hover:text-[#656C57] transition-colors mt-0.5">
                {product.name}
              </h3>
              <p className="text-xs text-[#736C60] line-clamp-2 mt-1 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Price and Details link */}
            <div className="flex items-center justify-between pt-4 mt-3 border-t border-[#ECE2CB]">
              <span className="text-sm font-semibold text-[#2C2621]">
                ${product.price.toFixed(2)}
              </span>
              <span className="text-xs text-[#797163] group-hover:text-[#2C2621] flex items-center gap-1 font-medium transition-colors">
                View piece &rarr;
              </span>
            </div>
          </Link>
          );
        })}
      </div>

      {/* Bottom View All Button */}
      <div className="mt-10 flex justify-center">
        <Link
          href="/catalog"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FAF6EC] hover:bg-[#F3EACB] border border-[#DFD3BA] text-xs font-semibold uppercase tracking-wider text-[#28231E] transition-colors shadow-2xs"
        >
          <span>View all pieces</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}
