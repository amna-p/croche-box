const STORAGE_KEY = "croche-box-cart";

const EMPTY_CART = [];
let items = [];
let loaded = false;
const listeners = new Set();

function normalizeItem(item) {
  if (!item || typeof item !== "object") return null;
  if (typeof item.id !== "string" || typeof item.name !== "string") return null;
  const price = Number(item.price);
  const quantity = Number(item.quantity);
  if (!Number.isFinite(price) || !Number.isFinite(quantity)) return null;

  return {
    id: item.id,
    name: item.name,
    price,
    quantity: Math.max(1, Math.floor(quantity)),
    image: typeof item.image === "string" ? item.image : "",
    shade: typeof item.shade === "string" ? item.shade : "",
  };
}

function readStorage() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeItem).filter(Boolean);
  } catch {
    return [];
  }
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage may be disabled; the cart still works for this session.
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

function commit(next) {
  items = next;
  persist();
  notify();
}

function onStorage(event) {
  if (event.key !== STORAGE_KEY) return;
  items = readStorage();
  notify();
}

export const cartStore = {
  subscribe(listener) {
    listeners.add(listener);
    if (listeners.size === 1 && typeof window !== "undefined") {
      window.addEventListener("storage", onStorage);
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && typeof window !== "undefined") {
        window.removeEventListener("storage", onStorage);
      }
    };
  },

  // React uses the server snapshot during hydration so markup stays empty,
  // then switches to the stored cart once the client is live.
  getSnapshot() {
    if (typeof window === "undefined") return EMPTY_CART;
    if (!loaded) {
      items = readStorage();
      loaded = true;
    }
    return items;
  },

  getServerSnapshot() {
    return EMPTY_CART;
  },

  addItem(product) {
    const quantity = Number(product.quantity) > 0 ? Math.floor(product.quantity) : 1;
    const price =
      typeof product.price === "number"
        ? product.price
        : parseFloat(String(product.price ?? "0").replace(/[₹$]/g, "")) || 0;

    const existing = items.find((item) => item.id === product.id);
    if (existing) {
      commit(
        items.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      );
      return;
    }

    commit([
      ...items,
      {
        id: product.id,
        name: product.name,
        price,
        quantity,
        image: product.image || product.images?.[0] || "",
        shade: product.shade || "Natural Butter",
      },
    ]);
  },

  updateQty(id, quantity) {
    if (quantity <= 0) {
      cartStore.removeItem(id);
      return;
    }
    commit(
      items.map((item) =>
        item.id === id ? { ...item, quantity: Math.floor(quantity) } : item
      )
    );
  },

  removeItem(id) {
    commit(items.filter((item) => item.id !== id));
  },

  clear() {
    commit([]);
  },
};
