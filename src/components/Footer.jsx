"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => {
        setEmail("");
        setSubscribed(false);
      }, 3500);
    }
  };

  return (
    <footer
      id="journal"
      className="bg-[#F7F2E5] border-t border-[#ECE0C8] pt-16 sm:pt-20 pb-12 px-4 sm:px-8 md:px-12 text-[#4A443A]"
    >
      <div className="max-w-7xl mx-auto space-y-16">
        {/* Editorial Quote Banner */}
        <div
          id="about"
          className="text-center max-w-2xl mx-auto space-y-3 scroll-mt-24"
        >
          <span className="w-8 h-px bg-[#C8BC9F] inline-block mb-2" />
          <p className="font-serif italic text-2xl sm:text-3xl text-[#28231E] leading-snug">
            &ldquo;In a hurried world, slow craft is a quiet revolution of
            touch, time, and care.&rdquo;
          </p>
          <span className="text-xs uppercase tracking-widest text-[#857D6F] block">
            The Croche Box Journal · Issue 08
          </span>
        </div>

        {/* Newsletter Signup Row */}
        <div className="bg-[#FAF6EC] rounded-[2.25rem] p-6 sm:p-10 border border-[#E7DECA] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center md:text-left">
            <h4 className="font-serif text-xl sm:text-2xl text-[#28231E]">
              Join the Slow Craft Circle
            </h4>
            <p className="text-xs sm:text-sm text-[#736B5E] max-w-md">
              Receive seasonal patterns, limited botanical dye drops, and
              mindful crochet inspiration.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="w-full md:w-auto flex-1 max-w-md flex items-center gap-2"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="w-full px-5 py-3 rounded-full bg-[#FCFAF5] border border-[#DDD3BC] focus:outline-none focus:border-[#7B846E] text-xs text-[#2C2621] placeholder:text-[#9A9385]"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-[#27231E] hover:bg-[#3E3933] text-[#FAF7EE] text-xs font-medium tracking-wide whitespace-nowrap transition-colors flex items-center gap-1.5 shadow-2xs"
            >
              {subscribed ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Subscribed</span>
                </>
              ) : (
                <>
                  <span>Subscribe</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 sm:gap-10 pt-4">
          {/* Brand Col */}
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#EFE3C3] flex items-center justify-center border border-[#E0D1AB]">
                <span className="w-2 h-2 rounded-full bg-[#7D856F]" />
              </span>
              <span className="font-serif text-2xl tracking-tight font-medium text-[#2C2621]">
                Croche Box
              </span>
            </div>
            <p className="text-xs text-[#787163] leading-relaxed max-w-sm">
              Handmade crochet accessories, wearables, and curated DIY kits—crafted
              in small batches with care.
            </p>
            <div className="text-[11px] text-[#8C8476]">
              Handcrafted in India · Worldwide Shipping
            </div>
          </div>

          {/* Col 1 */}
          <div className="space-y-3">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-[#2C2621]">
              Collections
            </h5>
            <ul className="space-y-2 text-xs text-[#6F675A]">
              <li>
                <Link href="/catalog?category=keychains" className="hover:text-[#2C2621] transition-colors">
                  Keychains
                </Link>
              </li>
              <li>
                <Link href="/catalog?category=tops" className="hover:text-[#2C2621] transition-colors">
                  Tops
                </Link>
              </li>
              <li>
                <Link href="/catalog?category=hair-accessories" className="hover:text-[#2C2621] transition-colors">
                  Hair Accessories
                </Link>
              </li>
              <li>
                <Link href="/catalog?category=bags" className="hover:text-[#2C2621] transition-colors">
                  Bags
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2 */}
          <div className="space-y-3">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-[#2C2621]">
              Explore
            </h5>
            <ul className="space-y-2 text-xs text-[#6F675A]">
              <li>
                <Link href="/#categories" className="hover:text-[#2C2621] transition-colors">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/#boxes" className="hover:text-[#2C2621] transition-colors">
                  Crochet Boxes
                </Link>
              </li>
              <li>
                <Link href="/catalog" className="hover:text-[#2C2621] transition-colors">
                  Full Catalog
                </Link>
              </li>
              <li>
                <Link href="/#about" className="hover:text-[#2C2621] transition-colors">
                  Our Story
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div className="space-y-3">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-[#2C2621]">
              Assistance
            </h5>
            <ul className="space-y-2 text-xs text-[#6F675A]">
              <li>
                <a
                  href="https://wa.me/919497163573"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#2C2621] transition-colors"
                >
                  Contact on WhatsApp
                </a>
              </li>
              <li>
                <Link href="/#boxes" className="hover:text-[#2C2621] transition-colors">
                  DIY Box Kits
                </Link>
              </li>
              <li>
                <Link href="/catalog" className="hover:text-[#2C2621] transition-colors">
                  Shop All Pieces
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-[#E8DFC9] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8A8274]">
          <p>© 2026 Croche Box. All rights reserved. Crafted with intention.</p>
          <div className="flex gap-6">
            <Link href="/#about" className="hover:text-[#2C2621] transition-colors">
              About
            </Link>
            <Link href="/catalog" className="hover:text-[#2C2621] transition-colors">
              Catalog
            </Link>
            <a
              href="https://wa.me/919497163573"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#2C2621] transition-colors"
            >
              Enquire
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
