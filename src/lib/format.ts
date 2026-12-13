export const formatNumber = (n: number) => Math.round(n).toLocaleString("en-IN");

/** Grams: one decimal below 10, whole numbers above. */
export const formatGrams = (n: number) => (n < 10 ? String(Math.round(n * 10) / 10) : String(Math.round(n)));
