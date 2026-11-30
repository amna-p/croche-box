"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import categoriesData from "@/data/categories.json";
import catalogData from "@/data/catalog.json";
import CustomBuildCard from "@/components/CustomBuildCard";

const CATEGORIES = categoriesData.items;
const CATALOG_ITEMS = catalogData.items;

export default function CategoriesGrid() {
  return (
    <section
      id="categories"
      className="py-12 sm:py-16 px-4 sm:px-8 md:px-12 max-w-7xl mx-auto"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div className="space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#7E876F]">
            Shop by Category
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif text-[#28231E] leading-tight">
            Categories
          </h2>
          <p className="text-sm text-[#6B6457] max-w-md">
            Browse handmade keychains, tops, hair accessories, and everyday
            bags.
          </p>
        </div>

        <a
          href="#catalog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#544D42] hover:text-[#28231E] transition-colors self-start sm:self-auto"
        >
          <span>View all pieces</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* 4-Column Compact Categories Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {CATEGORIES.map((category) => {
          const itemCount = CATALOG_ITEMS.filter(
            (product) => product.category === category.id
          ).length;
          return (
            <Link
              key={category.id}
              href={`/catalog?category=${encodeURIComponent(category.id)}`}
              className="group block bg-[#FAF6EC] rounded-2xl overflow-hidden border border-[#ECE2CB] transition-all duration-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7E876F]"
            >
              {/* Compact Image Wrap with explicit aspect-ratio to prevent CLS */}
              <div className="relative aspect-[4/3] w-full bg-[#EAE1CB] img-zoom-wrap">
                <Image
                  src={category.image}
                  alt={category.title}
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />

                {/* Item Count Pill */}
                <div className="absolute top-2.5 left-2.5 glass-pill px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wider uppercase text-[#544D42]">
                  {itemCount} {itemCount === 1 ? "piece" : "pieces"}
                </div>
              </div>

              {/* Compact Category Caption */}
              <div className="p-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-serif text-base sm:text-lg text-[#28231E] font-medium group-hover:text-[#676F59] transition-colors truncate">
                    {category.title}
                  </h3>
                  <p className="text-[11px] text-[#827A6D] mt-0.5 truncate">
                    {category.subtitle}
                  </p>
                </div>
                <span className="w-7 h-7 shrink-0 rounded-full bg-[#F3EACB] border border-[#E6DAC0] flex items-center justify-center text-[#2C2621] group-hover:bg-[#7D856F] group-hover:text-[#FDFCF7] group-hover:border-[#7D856F] transition-colors">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          );
        })}

        {/* Custom Build — a contact CTA, not a category */}
        <CustomBuildCard showPromo={false} />
      </div>
    </section>
  );
}
