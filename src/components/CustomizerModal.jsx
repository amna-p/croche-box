"use client";

import { useState } from "react";
import Image from "next/image";
import { X, Check, Sparkles, Box, ShieldCheck } from "lucide-react";

export default function CustomizerModal({ isOpen, onClose, onAddToCart }) {
  if (!isOpen) return null;

  const [yarnColor, setYarnColor] = useState("butter");
  const [fiber, setFiber] = useState("merino");
  const [hook, setHook] = useState("birch");
  const [pattern, setPattern] = useState("bag");
  const [addExtras, setAddExtras] = useState(true);

  const colors = [
    { id: "butter", name: "Butter Custard", hex: "#F6EDC1", desc: "Pastel buttery warmth" },
    { id: "vanilla", name: "Oat Vanilla", hex: "#FAF5E4", desc: "Natural unbleached linen" },
    { id: "sage", name: "Pistachio Sage", hex: "#D7DEC8", desc: "Soft botanical herb" },
    { id: "honey", name: "Warm Honey", hex: "#E9CD9B", desc: "Sun-drenched amber" },
  ];

  const fibers = [
    { id: "merino", name: "Organic Highland Merino", price: 0, tag: "Plump & Soft" },
    { id: "alpaca", name: "Brushed Baby Alpaca", price: 12, tag: "Featherweight Cloud" },
    { id: "cotton", name: "Peruvian Pima Cotton", price: 4, tag: "Breathable & Crisp" },
  ];

  const hooks = [
    { id: "birch", name: "Turned Japanese Birch (5.0mm)", price: 0 },
    { id: "bamboo", name: "Hand-Carved Kyoto Bamboo", price: 6 },
    { id: "brass", name: "Ergonomic Maple & Brass Hook", price: 14 },
  ];

  const patterns = [
    { id: "bag", name: "The Butter Daisy Market Bag", time: "3.5 hrs · Beginner" },
    { id: "bonnet", name: "The Scalloped Cloud Bonnet", time: "4 hrs · Intermediate" },
    { id: "coasters", name: "Petal Coaster Trio & Pot Cozy", time: "2 hrs · First Project" },
  ];

  // Base price: $52
  const basePrice = 52;
  const fiberExtra = fibers.find((f) => f.id === fiber)?.price || 0;
  const hookExtra = hooks.find((h) => h.id === hook)?.price || 0;
  const extrasCost = addExtras ? 14 : 0;
  const totalPrice = basePrice + fiberExtra + hookExtra + extrasCost;

  const handleConfirm = () => {
    const customItem = {
      id: `custom-box-${Date.now()}`,
      name: `Custom Crochet Box (${colors.find((c) => c.id === yarnColor)?.name})`,
      category: "boxes",
      price: totalPrice,
      image: "/images/crochet-box.jpg",
      shade: colors.find((c) => c.id === yarnColor)?.name,
      description: `${fibers.find((f) => f.id === fiber)?.name} + ${
        hooks.find((h) => h.id === hook)?.name
      } + ${patterns.find((p) => p.id === pattern)?.name}`,
    };
    onAddToCart(customItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2C2621]/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#FCFAF5] rounded-[2.5rem] p-6 sm:p-8 border border-[#E7DECB] shadow-2xl overflow-y-auto max-h-[92vh]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 w-9 h-9 rounded-full bg-[#F3ECDD] hover:bg-[#EAE0CD] text-[#554E43] flex items-center justify-center transition-colors"
          aria-label="Close builder"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="mb-6 pr-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#7E876F] mb-1">
            <Sparkles className="w-3.5 h-3.5 text-[#E6C974]" />
            <span>Interactive Atelier</span>
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl text-[#28231E]">
            Build Your Bespoke Crochet Box
          </h3>
          <p className="text-xs sm:text-sm text-[#736B5E] mt-1">
            Select your fiber tone, ergonomic hook, and project pattern. Packed in
            our signature embossed keepsake box.
          </p>
        </div>

        <div className="space-y-6">
          {/* Step 1: Colorway */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#574F44] block mb-2.5">
              1. Signature Colorway
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {colors.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setYarnColor(c.id)}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    yarnColor === c.id
                      ? "border-[#7B846E] bg-[#F7F2E2] shadow-2xs"
                      : "border-[#ECE2CD] bg-[#FAF6EC] hover:bg-[#F3EBD9]"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 inline-block"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="text-xs font-medium text-[#2C2621]">
                      {c.name}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#7A7265]">{c.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Fiber */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#574F44] block mb-2.5">
              2. Natural Fiber Yarn (300g)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {fibers.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFiber(f.id)}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    fiber === f.id
                      ? "border-[#7B846E] bg-[#F7F2E2] shadow-2xs"
                      : "border-[#ECE2CD] bg-[#FAF6EC] hover:bg-[#F3EBD9]"
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-semibold text-[#2C2621]">
                      {f.name}
                    </span>
                    {f.price > 0 && (
                      <span className="text-[11px] font-semibold text-[#7E876F]">
                        +${f.price}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-[#867E70] bg-[#ECE3CE] px-2 py-0.5 rounded-full inline-block">
                    {f.tag}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Project Pattern */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#574F44] block mb-2.5">
              3. Included Pattern Guide &amp; Chart
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {patterns.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPattern(p.id)}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    pattern === p.id
                      ? "border-[#7B846E] bg-[#F7F2E2] shadow-2xs"
                      : "border-[#ECE2CD] bg-[#FAF6EC] hover:bg-[#F3EBD9]"
                  }`}
                >
                  <p className="text-xs font-semibold text-[#2C2621]">
                    {p.name}
                  </p>
                  <p className="text-[10px] text-[#7A7265] mt-1">{p.time}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Step 4: Hooks */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-[#574F44] block mb-2.5">
              4. Ergonomic Hook
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {hooks.map((h) => (
                <button
                  key={h.id}
                  onClick={() => setHook(h.id)}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    hook === h.id
                      ? "border-[#7B846E] bg-[#F7F2E2] shadow-2xs"
                      : "border-[#ECE2CD] bg-[#FAF6EC] hover:bg-[#F3EBD9]"
                  }`}
                >
                  <p className="text-xs font-semibold text-[#2C2621]">
                    {h.name}
                  </p>
                  {h.price > 0 ? (
                    <span className="text-[10px] text-[#7E876F] font-semibold mt-0.5 inline-block">
                      +${h.price}
                    </span>
                  ) : (
                    <span className="text-[10px] text-[#867E70] mt-0.5 inline-block">
                      Included
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Extra: Apothecary Care Kit Add-on */}
          <div
            onClick={() => setAddExtras(!addExtras)}
            className={`cursor-pointer p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
              addExtras
                ? "bg-[#F7F2E2] border-[#7B846E]"
                : "bg-[#FAF6EC] border-[#ECE2CD]"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                  addExtras
                    ? "bg-[#7B846E] border-[#7B846E] text-white"
                    : "border-[#C7BBA3]"
                }`}
              >
                {addExtras && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>
              <div>
                <p className="text-xs font-medium text-[#2C2621]">
                  Include Atelier Apothecary Set (+ $14.00)
                </p>
                <p className="text-[11px] text-[#7D7668]">
                  Lavender wool soap, solid cedarwood ball, and brass snips.
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#2C2621]">+$14</span>
          </div>
        </div>

        {/* Footer with Total and Add to Bag */}
        <div className="mt-8 pt-5 border-t border-[#ECE2CB] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-[#8A8274] block">
              Configured Box Total
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-serif font-semibold text-[#28231E]">
                ${totalPrice.toFixed(2)}
              </span>
              <span className="text-xs text-[#7B7466]">
                Free worldwide carbon-neutral delivery
              </span>
            </div>
          </div>

          <button
            onClick={handleConfirm}
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#27231E] hover:bg-[#3E3933] text-[#FAF7EE] text-xs font-medium tracking-wide transition-all shadow-xs"
          >
            Add Configured Box to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
