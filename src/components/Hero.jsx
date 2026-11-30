"use client";

import Image from "next/image";
import { ArrowDown, Sparkles } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative pt-2 sm:pt-4 px-3 sm:px-6 md:px-10">
      {/* Hero Banner Container */}
      <div className="relative w-full max-w-7xl mx-auto rounded-3xl sm:rounded-[2.75rem] overflow-hidden bg-[#F2EBDA] shadow-xs">
        {/* Photographic Background */}
        <div className="relative h-[68vh] min-h-[480px] max-h-[740px] w-full">
          <picture>
            <source
              media="(max-width: 639px)"
              srcSet="/images/hero-cover-portrait.webp"
            />
            <Image
              src="/images/hero-cover-landscape.webp"
              alt="Handcrafted crochet pieces arranged in a warm flat lay"
              fill
              unoptimized
              loading="eager"
              fetchPriority="high"
              className="object-cover object-center filter brightness-[0.96] contrast-[0.98]"
              sizes="(max-width: 1280px) 100vw, 1280px"
            />
          </picture>

          {/* Warm Cream and Pastel Yellow Tint Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#26211C]/65 via-[#635544]/20 to-[#FAF6ED]/25" />
          <div className="absolute inset-0 bg-[#FFFBEA]/10 mix-blend-soft-light" />

          {/* Subtle Top Details / Badges */}
          <div className="absolute top-20 sm:top-24 inset-x-6 sm:inset-x-12 flex justify-between items-center text-xs tracking-wider uppercase text-[#FBF8F1]/90">
            <span className="flex items-center gap-1.5 backdrop-blur-md bg-[#26211C]/35 px-3 py-1.5 rounded-full border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-[#F8EFBE]" />
              <span>Handmade Collection 2026</span>
            </span>
            <span className="hidden sm:inline-block backdrop-blur-md bg-[#26211C]/35 px-3 py-1.5 rounded-full border border-white/20">
              Handcrafted Cotton &amp; Soft Yarn
            </span>
          </div>

          {/* Center-Bottom: Massive Editorial Serif Title "Croche Box" */}
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-end pb-2 sm:pb-3 overflow-hidden pointer-events-none select-none">
            <h1 className="font-serif font-light text-[3.75rem] sm:text-[6.75rem] md:text-[9rem] lg:text-[11.5rem] leading-[0.85] tracking-tight text-[#FAF7EE] drop-shadow-sm text-center whitespace-nowrap">
              Croche Box
            </h1>
          </div>
        </div>
      </div>

      {/* Floating gentle anchor link */}
      <div className="flex justify-center -mt-4 relative z-10">
        <a
          href="#catalog"
          aria-label="Scroll down to Hand-Finished Pieces"
          className="w-8 h-8 rounded-full bg-[#FAF5E6] hover:bg-[#F4ECDA] border border-[#E4D9C0] flex items-center justify-center text-[#6B6356] shadow-xs transition-transform hover:translate-y-0.5"
        >
          <ArrowDown className="w-3.5 h-3.5" />
        </a>
      </div>
    </section>
  );
}
