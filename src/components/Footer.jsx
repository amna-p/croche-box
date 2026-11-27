"use client";

import { useState } from "react";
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
            The Croché Atelier Journal · Issue 08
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
                croché
              </span>
            </div>
            <p className="text-xs text-[#787163] leading-relaxed max-w-sm">
              Artisan crochet atelier cultivating mindfulness through organic
              botanical fibers, tactile stitches, and curated box kits. Handcrafted
              with slow warmth.
            </p>
            <div className="text-[11px] text-[#8C8476]">
              Atelier &amp; Studio · Kyoto &amp; Lima
            </div>
          </div>

          {/* Col 1 */}
          <div className="space-y-3">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-[#2C2621]">
              Collections
            </h5>
            <ul className="space-y-2 text-xs text-[#6F675A]">
              <li>
                <a href="#boxes" className="hover:text-[#2C2621] transition-colors">
                  Crochet Box Sets
                </a>
              </li>
              <li>
                <a href="#catalog" className="hover:text-[#2C2621] transition-colors">
                  Waffle Market Bags
                </a>
              </li>
              <li>
                <a href="#catalog" className="hover:text-[#2C2621] transition-colors">
                  Cloud Bonnet &amp; Mitts
                </a>
              </li>
              <li>
                <a href="#catalog" className="hover:text-[#2C2621] transition-colors">
                  Botanical Dyed Skeins
                </a>
              </li>
            </ul>
          </div>

          {/* Col 2 */}
          <div className="space-y-3">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-[#2C2621]">
              Philosophy
            </h5>
            <ul className="space-y-2 text-xs text-[#6F675A]">
              <li>
                <a href="#philosophy" className="hover:text-[#2C2621] transition-colors">
                  Slow Craft Manifesto
                </a>
              </li>
              <li>
                <a href="#philosophy" className="hover:text-[#2C2621] transition-colors">
                  Peruvian Highland Wool
                </a>
              </li>
              <li>
                <a href="#philosophy" className="hover:text-[#2C2621] transition-colors">
                  Plant Extract Dyes
                </a>
              </li>
              <li>
                <a href="#philosophy" className="hover:text-[#2C2621] transition-colors">
                  Zero Synthetic Fibers
                </a>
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
                <a href="#" className="hover:text-[#2C2621] transition-colors">
                  Care &amp; Washing Guide
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#2C2621] transition-colors">
                  Video Stitch Tutorials
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#2C2621] transition-colors">
                  Complimentary Shipping
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#2C2621] transition-colors">
                  Contact the Atelier
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-[#E8DFC9] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8A8274]">
          <p>© 2026 croché atelier. All rights reserved. Crafted with intention.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-[#2C2621] transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-[#2C2621] transition-colors">
              Terms of Craft
            </a>
            <a href="#" className="hover:text-[#2C2621] transition-colors">
              Accessibility
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
