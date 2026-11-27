"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
// import PhilosophySection from "@/components/PhilosophySection";
import CategoriesGrid from "@/components/CategoriesGrid";
import AllInOneBoxSection from "@/components/AllInOneBoxSection";
import CatalogSection from "@/components/CatalogSection";
import CustomizerModal from "@/components/CustomizerModal";
import ProductQuickView from "@/components/ProductQuickView";
import Footer from "@/components/Footer";
import { useCart } from "@/context/CartContext";

export default function Home() {
  const { setCartOpen, totalCartCount, handleAddToCart } = useCart();
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  return (
    <div className="min-h-screen bg-[#FAF7EE] text-[#28231E] flex flex-col font-sans selection:bg-[#F4E8C2] selection:text-[#25201B]">
      {/* Floating Navbar */}
      <Navbar
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {/* Hero Section with large editorial typography & macro photography */}
        <Hero />

        {/* Categories Grid */}
        <CategoriesGrid />

        {/* All-in-One Crochet Box Section */}
        <AllInOneBoxSection />

        {/* Atelier Catalog Grid */}
        <CatalogSection
          onSelectProduct={(item) => setSelectedProduct(item)}
          onAddToCart={handleAddToCart}
        />

        {/* Philosophy Section (Atelier Manifesto) - hidden
        <PhilosophySection
          onSelectProduct={(item) => setSelectedProduct(item)}
        />
        */}
      </main>

      {/* Aesthetic Footer */}
      <Footer />

      {/* Interactive Bespoke Box Builder Modal */}
      <CustomizerModal
        isOpen={customizerOpen}
        onClose={() => setCustomizerOpen(false)}
        onAddToCart={handleAddToCart}
      />

      {/* Product Quick View Modal */}
      <ProductQuickView
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
}
