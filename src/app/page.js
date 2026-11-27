"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
// import PhilosophySection from "@/components/PhilosophySection";
import CategoriesGrid from "@/components/CategoriesGrid";
import AllInOneBoxSection from "@/components/AllInOneBoxSection";
import CatalogSection from "@/components/CatalogSection";
import CustomizerModal from "@/components/CustomizerModal";
import CartDrawer from "@/components/CartDrawer";
import ProductQuickView from "@/components/ProductQuickView";
import Footer from "@/components/Footer";
import { Check, Sparkles } from "lucide-react";

export default function Home() {
  const [cartOpen, setCartOpen] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [toast, setToast] = useState(null);

  // Initial cart state
  const [cartItems, setCartItems] = useState([
    {
      id: "init-box-daisy",
      name: "The Daisy Bloom Box Kit",
      price: 54.0,
      quantity: 1,
      image: "/images/crochet-box.jpg",
      shade: "Pastel Butter Yellow",
    },
  ]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  const handleAddToCart = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + (product.quantity || 1) }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price:
            typeof product.price === "number"
              ? product.price
              : parseFloat(product.price.replace("$", "")),
          quantity: product.quantity || 1,
          image: product.image,
          shade: product.shade || "Natural Butter",
        },
      ];
    });
    showToast(`Added "${product.name}" to your bag`);
  };

  const handleUpdateQty = (id, newQty) => {
    if (newQty <= 0) {
      handleRemoveItem(id);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity: newQty } : item))
    );
  };

  const handleRemoveItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#FAF7EE] text-[#28231E] flex flex-col font-sans selection:bg-[#F4E8C2] selection:text-[#25201B]">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-bottom-3 duration-200 pointer-events-none">
          <div className="glass-pill px-5 py-2.5 rounded-full flex items-center gap-2.5 shadow-md border border-[#E2D6BE] text-xs font-medium text-[#28231E]">
            <span className="w-5 h-5 rounded-full bg-[#7D856F] text-white flex items-center justify-center">
              <Check className="w-3 h-3 stroke-[3]" />
            </span>
            <span>{toast}</span>
          </div>
        </div>
      )}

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

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
      />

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
