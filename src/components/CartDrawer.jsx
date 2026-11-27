"use client";

import Image from "next/image";
import { X, Plus, Minus, Trash2, ArrowRight, ShieldCheck } from "lucide-react";

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemove,
}) {
  if (!isOpen) return null;

  const subtotal = items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );
  const freeShippingThreshold = 60;
  const progressToFree = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Dimmed Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#26211C]/40 backdrop-blur-xs transition-opacity duration-300"
      />

      {/* Slide Drawer Panel */}
      <div className="relative w-full max-w-md bg-[#FAF6EC] h-full shadow-2xl border-l border-[#E5DAC1] flex flex-col justify-between z-10 animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="p-6 border-b border-[#EAE0CB] flex items-center justify-between">
          <div>
            <h3 className="font-serif text-2xl text-[#28231E]">
              Your Atelier Bag
            </h3>
            <p className="text-xs text-[#80786B] mt-0.5">
              {items.length} {items.length === 1 ? "creation" : "creations"}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close cart drawer"
            className="w-8 h-8 rounded-full bg-[#EFE6D4] hover:bg-[#E5DAC3] text-[#554E43] flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Progress bar */}
        <div className="px-6 py-3 bg-[#F4EDE0] border-b border-[#E8DEC9]">
          <div className="flex justify-between items-center text-xs text-[#635C50] mb-1.5">
            {subtotal >= freeShippingThreshold ? (
              <span className="font-medium text-[#5F6750]">
                🌿 You qualify for complimentary atelier shipping!
              </span>
            ) : (
              <span>
                Add{" "}
                <span className="font-semibold text-[#2C2621]">
                  ${(freeShippingThreshold - subtotal).toFixed(2)}
                </span>{" "}
                more for complimentary shipping
              </span>
            )}
          </div>
          <div className="w-full h-1.5 bg-[#E6DAC3] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#7D856F] rounded-full transition-all duration-300"
              style={{ width: `${progressToFree}%` }}
            />
          </div>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="w-16 h-16 rounded-full bg-[#EFE6D4] flex items-center justify-center text-[#7A7366]">
                <svg
                  viewBox="0 0 24 24"
                  className="w-8 h-8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              </div>
              <h4 className="font-serif text-lg text-[#28231E]">
                Your bag is empty
              </h4>
              <p className="text-xs text-[#80786B] max-w-xs leading-relaxed">
                Explore our handmade keychains, tops, hair accessories, bags,
                and crochet boxes.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="bg-[#FCFAF5] rounded-2xl p-3.5 border border-[#ECE2CB] flex gap-3.5"
              >
                {/* Thumb */}
                <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-[#ECE4CE] shrink-0">
                  <Image
                    src={item.image || "/images/product-hero.jpg"}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-serif text-sm font-medium text-[#28231E] truncate">
                        {item.name}
                      </h4>
                      <button
                        onClick={() => onRemove(item.id)}
                        aria-label="Remove item"
                        className="text-[#9C9486] hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {item.shade && (
                      <p className="text-[11px] text-[#7E776A] mt-0.5">
                        {item.shade}
                      </p>
                    )}
                  </div>

                  <div className="flex justify-between items-center mt-2">
                    {/* Stepper */}
                    <div className="flex items-center rounded-full bg-[#F3ECDD] border border-[#E4D9C3] px-2 py-0.5">
                      <button
                        onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                        className="text-[#554E43] hover:text-[#28231E] p-0.5"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-semibold text-[#28231E] px-2 tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                        className="text-[#554E43] hover:text-[#28231E] p-0.5"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-xs font-semibold text-[#28231E]">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Checkout Footer */}
        {items.length > 0 && (
          <div className="p-6 bg-[#FCFAF5] border-t border-[#E8DFC9] space-y-4">
            <div className="space-y-1.5 text-xs text-[#6F685B]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-[#28231E]">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>
                  {subtotal >= freeShippingThreshold ? (
                    <span className="text-[#676F59] font-medium">Free</span>
                  ) : (
                    "$6.00"
                  )}
                </span>
              </div>
              <div className="flex justify-between text-sm font-serif font-medium text-[#28231E] pt-2 border-t border-[#EAE0CB]">
                <span>Estimated Total</span>
                <span>
                  $
                  {(
                    subtotal + (subtotal >= freeShippingThreshold ? 0 : 6)
                  ).toFixed(2)}
                </span>
              </div>
            </div>

            <a
              href={`https://wa.me/919497163573?text=${encodeURIComponent(
                [
                  "Hi Croche Box! I'd like to place an order:",
                  "",
                  ...items.map(
                    (i) =>
                      `• ${i.name} × ${i.quantity} — $${(
                        i.price * i.quantity
                      ).toFixed(2)}`
                  ),
                  "",
                  `Subtotal: $${subtotal.toFixed(2)}`,
                  `Estimated Total: $${(
                    subtotal + (subtotal >= freeShippingThreshold ? 0 : 6)
                  ).toFixed(2)}`,
                ].join("\n")
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 rounded-full bg-[#27231E] hover:bg-[#3D3832] text-[#FAF7EE] text-xs font-medium tracking-wide flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <span>Order via WhatsApp</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[#867F72]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#7E876F]" />
              <span>Eco-friendly packaging · Handcrafted with care</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
