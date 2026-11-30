"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, Sparkles, Check, Heart } from "lucide-react";

export default function PhilosophySection({ onSelectProduct }) {
  const [activeSwatch, setActiveSwatch] = useState("butter");
  const [liked, setLiked] = useState(false);

  const swatches = [
    { id: "butter", name: "Butter Cream", hex: "#F7EEBE", ring: "ring-[#E6D799]" },
    { id: "vanilla", name: "Warm Vanilla", hex: "#FAF5E4", ring: "ring-[#E8DEC1]" },
    { id: "sage", name: "Muted Pistachio", hex: "#D6DDC7", ring: "ring-[#BAC4A6]" },
    { id: "honey", name: "Toasted Honey", hex: "#E9CA95", ring: "ring-[#CEAA6A]" },
  ];

  const heroItem = {
    id: "hero-butter-bowl",
    name: "The Artisan Butter Dish & Wool Skein",
    tagline: "Hand-coiled stitch with raw maple spool & organic merino yarn",
    price: "₹48.00",
    color: activeSwatch,
    rating: "4.9 · 128 heirloom reviews",
    image: "/images/product-hero.jpg",
  };

  return (
    <section
      id="philosophy"
      className="py-16 sm:py-24 px-4 sm:px-8 md:px-12 max-w-7xl mx-auto"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        {/* Left Column: Editorial Text & Philosophy */}
        <div className="lg:col-span-5 xl:col-span-5 flex flex-col justify-center space-y-6 lg:pr-6">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#7E876F]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7E876F]" />
            <span>Atelier Manifesto</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-[2.75rem] font-medium leading-[1.12] tracking-tight text-[#28231E]">
            New philosophy of slow craft: mindful loops &amp; warmth
          </h2>

          <div className="space-y-4 text-[14px] sm:text-[15px] leading-relaxed text-[#676156]">
            <p>
              Croché is about conscious simplicity — gentle hand-turned hooks,
              unbleached organic highland fleece, and soft tactile textures
              designed for real everyday presence.
            </p>
            <p>
              We believe slow craft should ground your daily rhythm, not
              overwhelm it, blending timeless artisan traditions with a calm,
              minimal aesthetic.
            </p>
          </div>

          {/* Color Palette Previewer */}
          <div className="pt-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-[#8C8476] block mb-2">
              Signature Botanical Dyes
            </span>
            <div className="flex items-center gap-3">
              {swatches.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setActiveSwatch(s.id)}
                  className={`w-7 h-7 rounded-full transition-all duration-200 flex items-center justify-center ${
                    activeSwatch === s.id
                      ? `ring-2 ${s.ring} ring-offset-2 ring-offset-[#FAF7EE] scale-105`
                      : "hover:scale-105"
                  }`}
                  style={{ backgroundColor: s.hex }}
                  title={s.name}
                  aria-label={`Select ${s.name}`}
                >
                  {activeSwatch === s.id && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2C2621]/70" />
                  )}
                </button>
              ))}
              <span className="text-xs text-[#7B7467] font-medium ml-1">
                {swatches.find((s) => s.id === activeSwatch)?.name}
              </span>
            </div>
          </div>

          {/* Action CTA Pill */}
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <a
              href="#catalog"
              className="inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-[#7D856F] hover:bg-[#6D755F] text-[#FAF7EE] text-xs font-medium tracking-wide transition-all shadow-xs hover:shadow-sm"
            >
              <span>More about Croché</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={() => onSelectProduct(heroItem)}
              className="text-xs font-semibold tracking-wide text-[#575147] hover:text-[#28231E] underline underline-offset-4 decoration-[#D6CBB3] hover:decoration-[#28231E] transition-colors"
            >
              Inspect Hero Piece
            </button>
          </div>
        </div>

        {/* Right Column: Hero Product Showcase with Soft Shadow */}
        <div className="lg:col-span-7 xl:col-span-7 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-lg">
            {/* Soft Ambient Shadow Blob underneath */}
            <div className="absolute -bottom-6 inset-x-8 h-12 bg-[#3A332A]/8 blur-2xl rounded-full" />

            {/* Product Card Container */}
            <div className="relative bg-[#FAF5E6] rounded-[2.25rem] p-5 sm:p-7 border border-[#ECE2CB] shadow-xs group transition-all duration-300 hover:shadow-md">
              {/* Product Badge & Wishlist */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-medium tracking-wider uppercase text-[#737A67] bg-[#EDF1E6] px-3 py-1 rounded-full border border-[#DCE3D4]">
                  No. 01 — Heirloom Edition
                </span>
                <button
                  onClick={() => setLiked(!liked)}
                  aria-label="Add to wishlist"
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                    liked
                      ? "text-rose-500 bg-rose-50 border border-rose-200"
                      : "text-[#888174] hover:text-[#2C2621] bg-[#F2EBDA] border border-[#E4DAC2]"
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${liked ? "fill-rose-500" : ""}`}
                  />
                </button>
              </div>

              {/* Main Product Image */}
              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#ECE4CF] img-zoom-wrap mb-5">
                <Image
                  src="/images/product-hero.jpg"
                  alt="Artisan ceramic bowl and handcrafted crochet wool"
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 100vw, 550px"
                />

                {/* Glassmorphism Price Pill overlay */}
                <div className="absolute bottom-3 right-3 glass-pill px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#2C2621] shadow-2xs">
                  ₹48.00
                </div>
              </div>

              {/* Product Info & Quick Buy Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl text-[#28231E] font-medium">
                    The Butter Petal Pot &amp; Wool Skein
                  </h3>
                  <p className="text-xs text-[#7A7468] mt-0.5">
                    Includes hand-carved maple crochet hook (5.5mm) + 200g skein
                  </p>
                </div>

                <button
                  onClick={() => onSelectProduct(heroItem)}
                  className="px-5 py-2.5 rounded-full bg-[#27231E] hover:bg-[#3E3933] text-[#FAF7EE] text-xs font-medium tracking-wide whitespace-nowrap transition-colors"
                >
                  Add to Box
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
