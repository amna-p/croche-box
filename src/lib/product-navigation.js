export const DEFAULT_RETURN_PATH = "/catalog";
export const HOME_CATALOG_PATH = "/#catalog";

const RETURN_PATH_KEY = "croche:return-path";
const RETURN_PATH_TTL = 60 * 60 * 1000; // 1 hour
const SCROLL_PREFIX = "croche:return-scroll:";

/**
 * Only allow same-site storefront paths as return destinations. This keeps the
 * `from` query parameter safe to use in a link (no open redirects) and avoids
 * bouncing people back into another product page by accident.
 */
export function sanitizeReturnPath(value) {
  if (typeof value !== "string" || !value) return DEFAULT_RETURN_PATH;

  const raw = value.trim();
  if (!raw.startsWith("/") || raw.startsWith("//") || /[\\\u0000-\u001f]/.test(raw)) {
    return DEFAULT_RETURN_PATH;
  }

  try {
    const url = new URL(raw, "https://return.local");
    if (url.origin !== "https://return.local") return DEFAULT_RETURN_PATH;
    if (url.pathname !== "/" && url.pathname !== "/catalog") {
      return DEFAULT_RETURN_PATH;
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return DEFAULT_RETURN_PATH;
  }
}

/** Build a product URL that remembers the exact page/filter it was opened from. */
export function productHref(id, returnPath = DEFAULT_RETURN_PATH) {
  const from = sanitizeReturnPath(returnPath);
  return `/products/${encodeURIComponent(id)}?from=${encodeURIComponent(from)}`;
}

/** Keep the origin around for product-to-product links that don't carry `from`. */
export function rememberReturnPath(path) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(
      RETURN_PATH_KEY,
      JSON.stringify({ path: sanitizeReturnPath(path), at: Date.now() })
    );
  } catch {
    // Storage can be unavailable (private mode / quota); links still work.
  }
}

export function readRememberedReturnPath() {
  if (typeof window === "undefined") return DEFAULT_RETURN_PATH;
  try {
    const raw = sessionStorage.getItem(RETURN_PATH_KEY);
    if (!raw) return DEFAULT_RETURN_PATH;
    const { path, at } = JSON.parse(raw);
    if (
      typeof path !== "string" ||
      typeof at !== "number" ||
      Date.now() - at > RETURN_PATH_TTL
    ) {
      return DEFAULT_RETURN_PATH;
    }
    return sanitizeReturnPath(path);
  } catch {
    return DEFAULT_RETURN_PATH;
  }
}

function scrollKey(path) {
  // Hash links (e.g. /#catalog) are positioned by the browser, not by us.
  const withoutHash = sanitizeReturnPath(path).split("#")[0];
  return `${SCROLL_PREFIX}${withoutHash}`;
}

export function rememberScroll(path) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(scrollKey(path), String(Math.round(window.scrollY)));
  } catch {
    // Non-critical: the return link still lands on the right page/filter.
  }
}

export function consumeScroll(path) {
  if (typeof window === "undefined") return null;
  const key = scrollKey(path);
  try {
    const raw = sessionStorage.getItem(key);
    if (raw === null) return null;
    sessionStorage.removeItem(key);
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? value : null;
  } catch {
    return null;
  }
}

export function restoreScroll(path) {
  if (typeof window === "undefined" || window.location.hash) return;
  const y = consumeScroll(path);
  if (y === null) return;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.scrollTo({ top: y, behavior: "instant" });
    });
  });
}
