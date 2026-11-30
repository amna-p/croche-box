"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Plus, Check, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import catalogData from "@/data/catalog.json";
import categoriesData from "@/data/categories.json";
import {
  productHref,
  rememberScroll,
  restoreScroll,
} from "@/lib/product-navigation";

const ALL_PRODUCTS = catalogData.items;
const PRODUCT_RANK = new Map(ALL_PRODUCTS.map((p, index) => [p.id, index]));
const CATEGORIES = categoriesData.items;
const CATEGORY_TITLES = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c.title])
);

export default function CatalogPageView() {
  const { totalCartCount, setCartOpen, handleAddToCart } = useCart();
  const searchParams = useSearchParams();
  const router = useRouter();
  const paramCategory = searchParams.get("category");
  const activeCategory =
    paramCategory && CATEGORIES.some((c) => c.id === paramCategory)
      ? paramCategory
      : "all";
  const query = searchParams.toString();
  const catalogHref = query ? `/catalog?${query}` : "/catalog";

  const [addedId, setAddedId] = useState(null);
  const [cardImageIdx, setCardImageIdx] = useState({});

  useEffect(() => {
    restoreScroll(catalogHref);
  }, [catalogHref]);

  const setActiveCategory = (catId) => {
    if (catId === "all") {
      router.replace("/catalog", { scroll: false });
    } else {
      router.replace(`/catalog?category=${encodeURIComponent(catId)}`, {
        scroll: false,
      });
    }
  };

  // catalog.json is append-only (new items are added at the end), so a higher
  // index means a more recently added product. Show latest additions first.
  const filtered = (activeCategory === "all"
    ? ALL_PRODUCTS
    : ALL_PRODUCTS.filter((p) => p.category === activeCategory)
  )
    .slice()
    .sort((a, b) => (PRODUCT_RANK.get(b.id) ?? -1) - (PRODUCT_RANK.get(a.id) ?? -1));

  const handleQuickAdd = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    handleAddToCart(product);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1800);
  };

  return (
    <div className="min-h-screen bg-[#FAF7EE] text-[#28231E] flex flex-col font-sans">
      <Navbar
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1 pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-8 md:px-12 max-w-7xl w-full mx-auto">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6B6457] hover:text-[#28231E] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Header & Category Filter Pills */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#7E876F]">
              Hand-Finished Pieces
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#28231E]">
              Full Atelier Catalog
            </h1>
            <p className="text-sm text-[#746E62]">
              Every tactile companion in soothing cream and pastel butter tones.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                activeCategory === "all"
                  ? "bg-[#27231E] text-[#FAF7EE] shadow-2xs"
                  : "bg-[#FAF5E6] hover:bg-[#F2EBDA] text-[#635C4F] border border-[#E7DDCA]"
              }`}
            >
              All ({ALL_PRODUCTS.length})
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-medium transition-all ${
                  activeCategory === cat.id
                    ? "bg-[#27231E] text-[#FAF7EE] shadow-2xs"
                    : "bg-[#FAF5E6] hover:bg-[#F2EBDA] text-[#635C4F] border border-[#E7DDCA]"
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="bg-[#FAF6EC] rounded-3xl border border-[#ECE2CB] p-12 text-center text-sm text-[#6B6457]">
            No pieces in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filtered.map((product) => {
              const images =
                Array.isArray(product.images) && product.images.length > 0
                  ? product.images
                  : [product.image];
              const activeIdx = cardImageIdx[product.id] || 0;
              const activeImage = images[activeIdx] || images[0];

              return (
                <Link
                  key={product.id}
                  href={productHref(product.id, catalogHref)}
                  onClick={() => rememberScroll(catalogHref)}
                  className="group bg-[#FAF6EC] rounded-[2rem] p-4 sm:p-5 border border-[#ECE2CB] hover:border-[#DACDB0] transition-all duration-300 hover:shadow-md flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[#ECE4CF] img-zoom-wrap mb-4">
                      <Image
                        src={activeImage}
                        alt={product.name}
                        fill
                        className="object-cover object-center"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                      />

                      {product.badge && (
                        <div className="absolute top-3 left-3 glass-pill px-3 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase text-[#474136]">
                          {product.badge}
                        </div>
                      )}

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

                      <button
                        type="button"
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

                    <span className="text-[11px] uppercase tracking-wider text-[#8A8275] font-medium">
                      {CATEGORY_TITLES[product.category] || product.category}
                    </span>
                    <h2 className="font-serif text-lg text-[#28231E] font-medium group-hover:text-[#656C57] transition-colors mt-0.5">
                      {product.name}
                    </h2>
                    <p className="text-xs text-[#736C60] line-clamp-2 mt-1 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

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
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
