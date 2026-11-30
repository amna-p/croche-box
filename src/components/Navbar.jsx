"use client";

import { useState, useEffect, useRef, useId } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ShoppingBag, Search, Menu, X, ArrowUpRight } from "lucide-react";
import catalogData from "@/data/catalog.json";
import categoriesData from "@/data/categories.json";
import { productHref } from "@/lib/product-navigation";

const ALL_PRODUCTS = catalogData.items;
const PRODUCT_BY_ID = new Map(ALL_PRODUCTS.map((p) => [p.id, p]));
const CATEGORY_TITLES = Object.fromEntries(
  categoriesData.items.map((c) => [c.id, c.title])
);
const SEARCH_HISTORY_KEY = "croche:search-history";
const MAX_HISTORY = 6;

function readSearchHistory() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => typeof id === "string" && PRODUCT_BY_ID.has(id));
  } catch {
    return [];
  }
}

function writeSearchHistory(ids) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(ids));
  } catch {
    // Storage can be unavailable (private mode / quota).
  }
}

function filterProducts(query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [];
  }

  const nameMatches = [];
  const otherMatches = [];

  for (const product of ALL_PRODUCTS) {
    const categoryTitle = CATEGORY_TITLES[product.category] || product.category;
    const name = product.name.toLowerCase();
    const haystack = `${categoryTitle} ${product.description || ""} ${
      product.badge || ""
    }`.toLowerCase();

    if (name.includes(normalized)) {
      nameMatches.push(product);
    } else if (haystack.includes(normalized)) {
      otherMatches.push(product);
    }
  }

  return [...nameMatches, ...otherMatches];
}

export default function Navbar({ cartCount, onOpenCart }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchHistoryIds, setSearchHistoryIds] = useState([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);
  const searchButtonRef = useRef(null);
  const dropdownId = useId();
  const pathname = usePathname();
  const router = useRouter();

  const returnPath = pathname === "/" ? "/" : "/catalog";
  const hasQuery = searchQuery.trim().length > 0;
  const results = filterProducts(searchQuery);
  const historyProducts = searchHistoryIds
    .map((id) => PRODUCT_BY_ID.get(id))
    .filter(Boolean);
  const visibleProducts = hasQuery ? results : historyProducts;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;

    const focusFrame = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });

    const handlePointerDown = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setSearchOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        searchButtonRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [searchOpen]);

  const toggleSearch = () => {
    setMobileMenuOpen(false);
    setActiveIndex(-1);
    setSearchOpen((prev) => {
      const next = !prev;
      if (next) {
        setSearchHistoryIds(readSearchHistory());
      }
      return next;
    });
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setActiveIndex(-1);
  };

  const recordSearchHistory = (productId) => {
    setSearchHistoryIds((prev) => {
      const next = [
        productId,
        ...prev.filter((id) => id !== productId),
      ].slice(0, MAX_HISTORY);
      writeSearchHistory(next);
      return next;
    });
  };

  const clearSearchHistory = () => {
    setSearchHistoryIds([]);
    setActiveIndex(-1);
    writeSearchHistory([]);
    searchInputRef.current?.focus();
  };

  const handleInputKeyDown = (event) => {
    if (!visibleProducts.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % visibleProducts.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? -1 : prev - 1));
    } else if (event.key === "Enter") {
      const target =
        activeIndex >= 0
          ? visibleProducts[activeIndex]
          : hasQuery && visibleProducts.length === 1
          ? visibleProducts[0]
          : null;
      if (target) {
        event.preventDefault();
        recordSearchHistory(target.id);
        closeSearch();
        router.push(productHref(target.id, returnPath));
      }
    }
  };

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
            <div ref={searchContainerRef} className="relative">
              <button
                ref={searchButtonRef}
                type="button"
                onClick={toggleSearch}
                aria-label="Search items"
                aria-expanded={searchOpen}
                aria-controls={dropdownId}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-[#2C2621] focus-visible:outline-offset-2 ${
                  searchOpen
                    ? "bg-[#EFE3C3] text-[#2C2621]"
                    : "text-[#554F45] hover:text-[#2C2621] hover:bg-[#F2EADA]"
                }`}
              >
                {searchOpen ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </button>

              {searchOpen && (
                <div
                  id={dropdownId}
                  role="region"
                  aria-label="Search products"
                  className="fixed inset-x-4 top-[4.5rem] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-3 sm:w-[23rem] bg-[#FCFAF4]/95 backdrop-blur-md rounded-3xl border border-[#E7DECA] shadow-xl shadow-amber-950/10 overflow-hidden z-50 origin-top sm:origin-top-right"
                >
                  {/* Search Input */}
                  <div
                    className={`p-3 ${
                      hasQuery || historyProducts.length > 0
                        ? "border-b border-[#EFE7D5]"
                        : ""
                    }`}
                  >
                    <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#FAF4E5] border border-[#E6DAC2] focus-within:border-[#7B846E] transition-colors">
                      <Search className="w-4 h-4 text-[#7A7265] shrink-0" />
                      <input
                        ref={searchInputRef}
                        type="search"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setActiveIndex(-1);
                        }}
                        onKeyDown={handleInputKeyDown}
                        placeholder="Search bunnies, bags, bouquets..."
                        aria-label="Search crochet pieces"
                        className="w-full bg-transparent text-sm text-[#2C2621] placeholder:text-[#9C9486] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery("");
                            setActiveIndex(-1);
                            searchInputRef.current?.focus();
                          }}
                          aria-label="Clear search"
                          className="w-5 h-5 rounded-full flex items-center justify-center text-[#7A7265] hover:text-[#2C2621] hover:bg-[#EADFC5] transition-colors shrink-0"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {(hasQuery || historyProducts.length > 0) && (
                    <>
                      {/* Results / History Header */}
                      <div className="px-4 pt-2.5 pb-1 flex items-center justify-between text-[11px] uppercase tracking-wider font-medium text-[#8A8275]">
                        <span>
                          {hasQuery ? "Matching pieces" : "Recent searches"}
                        </span>
                        {hasQuery ? (
                          <span className="tabular-nums">
                            {results.length}{" "}
                            {results.length === 1 ? "result" : "results"}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={clearSearchHistory}
                            className="text-[11px] uppercase tracking-wider font-medium text-[#8A8275] hover:text-[#2C2621] transition-colors focus-visible:outline-2 focus-visible:outline-[#2C2621] focus-visible:outline-offset-2 rounded"
                          >
                            Clear
                          </button>
                        )}
                      </div>

                      {/* Product List */}
                      <div className="max-h-[min(22rem,60vh)] overflow-y-auto px-2 pb-2 space-y-1">
                        {visibleProducts.length > 0 ? (
                          visibleProducts.map((product, index) => {
                            const isActive = index === activeIndex;
                            const categoryLabel =
                              CATEGORY_TITLES[product.category] ||
                              product.category;

                            return (
                              <Link
                                key={product.id}
                                href={productHref(product.id, returnPath)}
                                onClick={() => {
                                  recordSearchHistory(product.id);
                                  closeSearch();
                                }}
                                onMouseEnter={() => setActiveIndex(index)}
                                className={`flex items-center gap-3 p-2 rounded-2xl transition-colors focus-visible:outline-2 focus-visible:outline-[#2C2621] focus-visible:outline-offset-[-2px] ${
                                  isActive
                                    ? "bg-[#F3EACB]/80"
                                    : "hover:bg-[#F5EFE0]"
                                }`}
                              >
                                <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-[#ECE4CE] border border-[#E7DECA]/70 shrink-0">
                                  <Image
                                    src={product.image}
                                    alt={product.name}
                                    fill
                                    className="object-cover"
                                    sizes="48px"
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="font-serif text-[15px] leading-snug font-medium text-[#2C2621] truncate">
                                    {product.name}
                                  </p>
                                  <p className="text-[11px] text-[#7A7265] truncate">
                                    {categoryLabel}
                                    {product.badge ? ` · ${product.badge}` : ""}
                                  </p>
                                </div>
                                <span className="text-xs font-semibold text-[#2C2621] tabular-nums shrink-0 pl-1">
                                  ₹{product.price.toFixed(2)}
                                </span>
                              </Link>
                            );
                          })
                        ) : (
                          <div className="py-8 px-4 text-center">
                            <p className="font-serif text-base text-[#2C2621]">
                              No pieces found
                            </p>
                            <p className="text-xs text-[#7A7265] mt-1">
                              Try searching for a bunny, tote, scrunchie, or
                              bouquet.
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Footer Link */}
                      {hasQuery && (
                        <div className="border-t border-[#EFE7D5] bg-[#FAF6EC]/70 px-4 py-2.5">
                          <Link
                            href="/catalog"
                            onClick={closeSearch}
                            className="flex items-center justify-between text-xs font-semibold text-[#5B634E] hover:text-[#2C2621] transition-colors"
                          >
                            <span>Browse full catalog</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => {
                closeSearch();
                onOpenCart();
              }}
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
              onClick={() => {
                closeSearch();
                setMobileMenuOpen(!mobileMenuOpen);
              }}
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
