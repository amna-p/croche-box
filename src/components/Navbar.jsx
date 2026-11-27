"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ShoppingBag, Search, Menu, X } from "lucide-react";

export default function Navbar({ cartCount, onOpenCart }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header className="fixed top-4 sm:top-6 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
        <nav
          className={`pointer-events-auto transition-all duration-300 w-full max-w-4xl rounded-full px-5 sm:px-7 py-2.5 sm:py-3 flex items-center justify-between ${
            scrolled
              ? "bg-[#FCFAF4]/90 backdrop-blur-md border border-[#E7DECA] shadow-sm shadow-amber-950/5"
              : "bg-[#FCFAF4]/80 backdrop-blur-sm border border-[#EFE7D5]/90"
          }`}
        >
          {/* Brand Logo & Mark */}
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#2C2621] group transition-opacity hover:opacity-85"
          >
            {/* Organic Wool Stitch / Monogram Icon */}
            <span className="w-7 h-7 rounded-full bg-[#EFE3C3] flex items-center justify-center border border-[#E0D1AB] shadow-2xs group-hover:rotate-12 transition-transform duration-300">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 text-[#686D58]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3a9 9 0 0 0-9 9c0 5 4 9 9 9 3 0 5-1.5 6-3.5" />
                <path d="M12 7a5 5 0 0 0-5 5c0 2.8 2.2 5 5 5 2 0 3-1 4-2" />
                <circle cx="16" cy="11" r="1.5" fill="currentColor" />
              </svg>
            </span>
            <span className="font-serif text-xl tracking-tight font-medium text-[#2C2621]">
              Croche Box
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-7 text-[13px] tracking-wide text-[#655F55] font-medium">
            <Link
              href="/#categories"
              className="hover:text-[#2C2621] transition-colors"
            >
              Categories
            </Link>
            <Link
              href="/#boxes"
              className="hover:text-[#2C2621] transition-colors flex items-center gap-1.5"
            >
              <span>Crochet Boxes</span>
              <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded-full bg-[#F5E8B9] text-[#6E6437]">
                New
              </span>
            </Link>
            <Link
              href="/#catalog"
              className="hover:text-[#2C2621] transition-colors"
            >
              Catalog
            </Link>
            <Link
              href="/#about"
              className="hover:text-[#2C2621] transition-colors"
            >
              About us
            </Link>
          </div>

          {/* Actions: Search, Cart, Mobile Toggle */}
          <div className="flex items-center gap-2">
            <button
              aria-label="Search items"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#554F45] hover:text-[#2C2621] hover:bg-[#F2EADA] transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenCart}
              aria-label="Shopping Bag"
              className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF4E5] hover:bg-[#F3EACB] border border-[#E8DDCA] text-[#2C2621] text-xs font-medium transition-all"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#5B634E]" />
              <span className="tabular-nums font-semibold text-[#3A352F]">
                {cartCount}
              </span>
            </button>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden w-8 h-8 rounded-full flex items-center justify-center text-[#554F45] hover:bg-[#F2EADA]"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-[#2C2621]/20 backdrop-blur-xs flex flex-col pt-24 px-6 md:hidden">
          <div className="bg-[#FAF6ED] rounded-3xl p-6 border border-[#E7DFCD] shadow-xl space-y-4">
            <nav className="flex flex-col space-y-3 text-base text-[#463F36] font-medium">
              <Link
                href="/#categories"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 border-b border-[#EEE6D4] flex justify-between items-center"
              >
                <span>Categories</span>
                <span className="text-xs text-[#8A8376]">Browse all</span>
              </Link>
              <Link
                href="/#boxes"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 border-b border-[#EEE6D4] flex justify-between items-center"
              >
                <div className="flex items-center gap-2">
                  <span>Crochet Boxes</span>
                  <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded-full bg-[#F5E8B9] text-[#6E6437]">
                    New
                  </span>
                </div>
                <span className="text-xs text-[#8A8376]">Kits</span>
              </Link>
              <Link
                href="/#catalog"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 border-b border-[#EEE6D4] flex justify-between items-center"
              >
                <span>Catalog</span>
                <span className="text-xs text-[#8A8376]">All pieces</span>
              </Link>
              <Link
                href="/#about"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 flex justify-between items-center"
              >
                <span>About us</span>
                <span className="text-xs text-[#8A8376]">Our story</span>
              </Link>
            </nav>
            <div className="pt-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCart();
                }}
                className="w-full py-3 rounded-full bg-[#7B846E] text-[#FDFCF7] text-sm font-medium flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Open Cart ({cartCount})</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
