"use client";

import { createContext, useContext, useState } from "react";
import CartDrawer from "@/components/CartDrawer";
import { Check } from "lucide-react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);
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
              : parseFloat(String(product.price).replace("$", "")),
          quantity: product.quantity || 1,
          image: product.image || product.images?.[0] || "/images/woven-tote.jpg",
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
    <CartContext.Provider
      value={{
        cartItems,
        cartOpen,
        setCartOpen,
        totalCartCount,
        handleAddToCart,
        handleUpdateQty,
        handleRemoveItem,
      }}
    >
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

      {children}

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
      />
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
