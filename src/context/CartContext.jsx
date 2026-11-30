"use client";

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";
import CartDrawer from "@/components/CartDrawer";
import { Check } from "lucide-react";
import { cartStore } from "@/lib/cart-store";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const cartItems = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getSnapshot,
    cartStore.getServerSnapshot
  );

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast(null);
    }, 2800);
  };

  const handleAddToCart = (product) => {
    cartStore.addItem(product);
    showToast(`Added "${product.name}" to your bag`);
  };

  const handleUpdateQty = (id, newQty) => {
    cartStore.updateQty(id, newQty);
  };

  const handleRemoveItem = (id) => {
    cartStore.removeItem(id);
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
