"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, Check, ArrowUpRight } from "lucide-react";
import catalogData from "@/data/catalog.json";
import categoriesData from "@/data/categories.json";
import {
  HOME_CATALOG_PATH,
  productHref,
  rememberScroll,
} from "@/lib/product-navigation";
import CustomBuildCard from "@/components/CustomBuildCard";

export const ALL_PRODUCTS = catalogData.items;
const CATEGORY_TITLES = Object.fromEntries(
  categoriesData.items.map((c) => [c.id, c.title])
);

// The home page shows a small, varied preview instead of the full catalog:
// one random piece from every category, then random pieces; the Custom Build
// card is the 9th tile so large screens still show 3 complete rows of 3.
const HOME_ITEM_COUNT = 8;

function shuffle(list, random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickHomeProducts(random) {
  const byCategory = new Map();
  for (const product of ALL_PRODUCTS) {
    if (!byCategory.has(product.category)) byCategory.set(product.category, []);
    byCategory.get(product.category).push(product);
  }

  const picked = [];
  const usedIds = new Set();
  for (const category of categoriesData.items) {
    const pool = byCategory.get(category.id);
    if (!pool?.length) continue;
    const item = pool[Math.floor(random() * pool.length)];
    picked.push(item);
    usedIds.add(item.id);
  }

  const others = ALL_PRODUCTS.filter((product) => !usedIds.has(product.id));
  picked.push(
    ...shuffle(others, random).slice(0, HOME_ITEM_COUNT - picked.length)
  );
  return shuffle(picked, random);
}

// A deterministic set for the prerendered HTML, swapped for a fresh random
// selection once the client hydrates (no hydration mismatch).
const SERVER_SELECTION = pickHomeProducts(seededRandom(2026));
let clientSelection = null;
const subscribeNoop = () => () => {};

function getClientSnapshot() {
  if (!clientSelection) clientSelection = pickHomeProducts(Math.random);
  return clientSelection;
}

function getServerSnapshot() {
  return SERVER_SELECTION;
}

export default function CatalogSection({ onAddToCart }) {
  const featuredProducts = useSyncExternalStore(
    subscribeNoop,
    getClientSnapshot,
    getServerSnapshot
  );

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
            Small-batch crochet pieces made to order and ready to ship.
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
        {featuredProducts.map((product) => {
          const images =
            Array.isArray(product.images) && product.images.length > 0
              ? product.images
              : [product.image];
          const activeIdx = cardImageIdx[product.id] || 0;
          const activeImage = images[activeIdx] || images[0];

          return (
          <Link
            key={product.id}
            href={productHref(product.id, HOME_CATALOG_PATH)}
            onClick={() => rememberScroll(HOME_CATALOG_PATH)}
            className="group block bg-[#FAF6EC] rounded-[2rem] p-4 sm:p-5 border border-[#ECE2CB] hover:border-[#DACDB0] transition-all duration-300 hover:shadow-md flex flex-col justify-between"
          >
            <div>
              {/* Product Image */}
              <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#ECE4CF] img-zoom-wrap mb-4">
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
                ₹{product.price.toFixed(2)}
              </span>
              <span className="text-xs text-[#797163] group-hover:text-[#2C2621] flex items-center gap-1 font-medium transition-colors">
                View piece &rarr;
              </span>
            </div>
          </Link>
          );
        })}

        {/* Custom Build — final tile in the last row, not a catalog product */}
        <CustomBuildCard />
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
