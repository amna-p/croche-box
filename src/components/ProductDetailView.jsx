"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { useCart } from "@/context/CartContext";

function shuffleItems(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildSuggestedProducts(currentProduct, allOtherProducts, total = 6) {
  const similar = allOtherProducts.filter(
    (item) => item.category === currentProduct.category
  );
  const different = allOtherProducts.filter(
    (item) => item.category !== currentProduct.category
  );

  // Reserve at least 2 random from other categories (when available)
  const randomMust = different.slice(0, Math.min(2, different.length));
  // Take at least 2 similar, and more if available, leaving room for the 2 random
  const similarSlotCount = Math.max(2, total - randomMust.length);
  const pickedSimilar = similar.slice(0, similarSlotCount);

  const combined = [...pickedSimilar, ...randomMust];
  if (combined.length < total) {
    const usedIds = new Set(combined.map((item) => item.id));
    const remaining = allOtherProducts.filter((item) => !usedIds.has(item.id));
    combined.push(...remaining.slice(0, total - combined.length));
  }

  return combined.slice(0, total);
}

function buildShuffledSuggestions(currentProduct, allOtherProducts, total = 6) {
  const similar = shuffleItems(
    allOtherProducts.filter((item) => item.category === currentProduct.category)
  );
  const different = shuffleItems(
    allOtherProducts.filter((item) => item.category !== currentProduct.category)
  );

  const randomMust = different.slice(0, Math.min(2, different.length));
  const similarSlotCount = Math.max(2, total - randomMust.length);
  const pickedSimilar = similar.slice(0, similarSlotCount);

  const combined = [...pickedSimilar, ...randomMust];
  if (combined.length < total) {
    const usedIds = new Set(combined.map((item) => item.id));
    const remaining = shuffleItems(
      allOtherProducts.filter((item) => !usedIds.has(item.id))
    );
    combined.push(...remaining.slice(0, total - combined.length));
  }

  return combined.slice(0, total);
}

function ProductRowList({ title, eyebrow, products, categoryTitles }) {
  if (!products || products.length === 0) return null;

  return (
    <section className="pt-12 border-t border-[#ECE2CB] space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#7E876F]">
            {eyebrow}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl text-[#28231E]">
            {title}
          </h2>
        </div>
        <Link
          href="/#catalog"
          className="text-xs font-semibold uppercase tracking-wider text-[#544D42] hover:text-[#28231E] inline-flex items-center gap-1 transition-colors"
        >
          <span>View all</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {products.map((item) => {
          const cover =
            Array.isArray(item.images) && item.images.length > 0
              ? item.images[0]
              : item.image;
          return (
            <li key={item.id}>
              <Link
                href={`/products/${item.id}`}
                className="group flex items-center gap-4 bg-[#FAF6EC] rounded-2xl p-3.5 border border-[#ECE2CB] hover:border-[#DACDB0] hover:shadow-sm transition-all"
              >
                <div className="relative w-20 h-20 shrink-0 rounded-xl overflow-hidden bg-[#ECE4CF]">
                  <Image
                    src={cover}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <span className="block text-[10px] uppercase tracking-wider font-medium text-[#8A8275]">
                    {categoryTitles?.[item.category] || item.category}
                  </span>
                  <h3 className="font-serif text-base text-[#28231E] font-medium group-hover:text-[#656C57] transition-colors leading-snug line-clamp-2">
                    {item.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#2C2621] tabular-nums">
                    $
                    {typeof item.price === "number"
                      ? item.price.toFixed(2)
                      : item.price}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function ProductDetailView({
  product,
  categoryTitle,
  otherProducts = [],
  categoryTitles = {},
}) {
  const { totalCartCount, setCartOpen, handleAddToCart } = useCart();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isAdded, setIsAdded] = useState(false);
  const [shuffledProducts, setShuffledProducts] = useState(() =>
    buildSuggestedProducts(product, otherProducts, 6)
  );

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setShuffledProducts(buildShuffledSuggestions(product, otherProducts, 6));
    });
    return () => cancelAnimationFrame(rafId);
  }, [otherProducts, product]);

  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.image || "/images/product-hero.jpg"];

  const safeIdx = activeImageIdx < images.length ? activeImageIdx : 0;

  const handleAdd = () => {
    handleAddToCart({
      ...product,
      image: images[0],
      quantity: 1,
    });
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1600);
  };

  return (
    <div className="min-h-screen bg-[#FAF7EE] text-[#28231E] flex flex-col font-sans">
      <Navbar
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1 pt-28 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-8 md:px-12 max-w-6xl w-full mx-auto">
        {/* Back Breadcrumb */}
        <div className="mb-8">
          <Link
            href="/#catalog"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6B6457] hover:text-[#28231E] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Catalog</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Flipkart-style Multi-Image Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-square w-full rounded-[2rem] overflow-hidden bg-[#ECE4CF] border border-[#E5DAC1] shadow-xs">
              <Image
                src={images[safeIdx]}
                alt={`${product.name} — view ${safeIdx + 1}`}
                fill
                priority
                className="object-cover object-center"
                sizes="(max-width: 1024px) 100vw, 560px"
              />

              {product.badge && (
                <div className="absolute top-4 left-4 glass-pill px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider text-[#4E473C]">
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
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass-pill text-[#2C2621] flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setActiveImageIdx((safeIdx + 1) % images.length)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass-pill text-[#2C2621] flex items-center justify-center shadow-sm hover:scale-105 transition-transform"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-4 right-4 glass-pill px-3 py-1 rounded-full text-xs font-medium text-[#4E473C] tabular-nums">
                    {safeIdx + 1} / {images.length}
                  </div>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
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
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Full Product Details & Actions */}
          <div className="lg:col-span-6 bg-[#FAF6EC] rounded-[2rem] border border-[#ECE2CB] p-6 sm:p-10 space-y-6">
            <div className="space-y-3">
              {categoryTitle && (
                <span className="inline-block text-xs font-semibold uppercase tracking-widest text-[#7E876F]">
                  {categoryTitle}
                </span>
              )}
              <h1 className="font-serif text-3xl sm:text-4xl text-[#28231E] font-medium leading-tight">
                {product.name}
              </h1>
              <p className="text-2xl font-semibold text-[#2C2621] tabular-nums">
                $
                {typeof product.price === "number"
                  ? product.price.toFixed(2)
                  : product.price}
              </p>
            </div>

            <div className="border-t border-[#ECE2CB] pt-5">
              <p className="text-sm sm:text-base text-[#6B6457] leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAdd}
                disabled={isAdded}
                className={`flex-1 min-h-[48px] px-6 py-3.5 rounded-full text-xs font-semibold tracking-wide flex items-center justify-center gap-2 transition-all shadow-xs ${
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
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>

              <WhatsAppButton
                product={product}
                categoryTitle={categoryTitle}
                className="flex-1"
              />
            </div>
          </div>
        </div>

        {/* Shuffled More Products List */}
        <div className="mt-16">
          <ProductRowList
            eyebrow="Discover More"
            title="You Might Also Like"
            products={shuffledProducts}
            categoryTitles={categoryTitles}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
