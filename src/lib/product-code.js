/**
 * Compute the next 4-digit category-wise product code.
 *
 * Categories are numbered sequentially by their order in categories.json:
 * - 1st category -> 1001 series (1001, 1002, ...)
 * - 2nd category -> 2001 series (2001, 2002, ...)
 * - etc.
 */
export function getCategorySeriesBase(categoryId, categoriesList = []) {
  const index = categoriesList.findIndex((cat) => cat.id === categoryId);
  const seriesNumber = index >= 0 ? index + 1 : categoriesList.length + 1;
  return seriesNumber * 1000;
}

export function getNextProductCode(
  categoryId,
  categoriesList = [],
  existingItems = []
) {
  const base = getCategorySeriesBase(categoryId, categoriesList);
  const minCode = base + 1;
  const maxAllowed = base + 999;

  let highest = base;
  for (const item of existingItems) {
    if (item.category !== categoryId) continue;
    const numeric = Number.parseInt(String(item.code ?? ""), 10);
    if (Number.isInteger(numeric) && numeric >= minCode && numeric <= maxAllowed) {
      if (numeric > highest) highest = numeric;
    }
  }

  return String(highest + 1);
}

/**
 * Fill in missing 4-digit category-wise codes for any items that don't have
 * one yet, preserving all existing valid codes.
 */
export function ensureProductCodes(items = [], categoriesList = []) {
  let changed = false;
  const result = [];

  for (const item of items) {
    const numeric = Number.parseInt(String(item.code ?? ""), 10);
    const hasValidCode = Number.isInteger(numeric) && numeric >= 1000 && numeric <= 9999;

    if (hasValidCode) {
      result.push(item);
    } else {
      changed = true;
      const nextCode = getNextProductCode(item.category, categoriesList, result);
      result.push({ ...item, code: nextCode });
    }
  }

  return { items: result, changed };
}
