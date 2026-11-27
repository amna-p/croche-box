"use client";

import { useState } from "react";
import boxesData from "@/data/boxes.json";

export default function AllInOneBoxSection() {
  const [activeBoxTab, setActiveBoxTab] = useState(0);

  const boxes = boxesData.items;

  return (
    <section
      id="boxes"
      className="relative py-16 sm:py-24 px-4 sm:px-8 md:px-12 max-w-7xl mx-auto overflow-hidden"
    >
      {/* Top Header of the Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-[#28231E]">
            All-in-One <br className="hidden sm:inline" />
            Crochet Box Set
          </h2>
          <p className="text-sm text-[#746E62] leading-relaxed max-w-md">
            Complete creative sets designed to simplify your making rituals
            without compromising materials or aesthetic quality.
          </p>
        </div>

        {/* Right side: Trio of aesthetic boxes preview */}
        <div className="lg:col-span-7">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {boxes.map((box, index) => (
              <div
                key={box.id}
                onClick={() => setActiveBoxTab(index)}
                className={`cursor-pointer rounded-2xl p-5 border transition-all duration-300 relative ${
                  box.bgClass
                } ${
                  activeBoxTab === index
                    ? "ring-2 ring-[#7B846E] shadow-sm -translate-y-1"
                    : "hover:-translate-y-0.5 opacity-90 hover:opacity-100"
                }`}
              >
                {/* Brand label like in ref image bottles */}
                <div className="flex justify-between items-start mb-6">
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${box.badgeClass}`}
                  >
                    {box.palette}
                  </span>
                  <span className="text-xs font-semibold text-[#2C2621]">
                    {box.price}
                  </span>
                </div>

                {/* Box Monogram Center (mimics the bottle logo in ref image) */}
                <div className="py-6 flex flex-col items-center justify-center text-center">
                  <span className="font-serif text-2xl font-normal text-[#2C2621] tracking-tight">
                    Croche Box
                  </span>
                  <span className="text-[10px] tracking-widest uppercase text-[#736B5E] mt-1">
                    craft kit
                  </span>
                </div>

                <div className="pt-3 border-t border-[#2C2621]/8">
                  <p className="text-xs font-semibold text-[#2C2621] truncate">
                    {box.name}
                  </p>
                  <p className="text-[11px] text-[#7A7263] mt-0.5 truncate">
                    {box.level}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
