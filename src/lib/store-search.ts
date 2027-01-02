import type { FitId, GarmentId } from "@/data/apparel";

// Keep the same vocabulary in the typeahead and the full results grid.
export function normaliseSearch(text: string) {
  return text.toLowerCase().replace(/['’]/g, "").replace(/[-–/]/g, " ")
    .replace(/(\d)\s+(oz|kg|g|m)\b/g, "$1$2")
    .replace(/\bt\s*shirts?\b/g, "tee")
    .replace(/\bpre\s*workout\b/g, "preworkout")
    .replace(/\b(mouth|groin)\s+guards?\b/g, "$1guard")
    .replace(/\bhead\s+gear\b/g, "headgear")
    .replace(/\bhandwraps?\b/g, "hand wraps")
    .replace(/\s+/g, " ").trim();
}

export function matchesSearch(words: string, query: string) {
  const normal = normaliseSearch(words);
  return normaliseSearch(query).split(" ").every((word) => normal.includes(word));
}

/** Let the card show the garment the customer searched for, unless an explicit filter takes priority. */
export function searchedLook(query: string): { garment?: GarmentId; fit?: FitId } {
  const q = normaliseSearch(query);
  const garment = /\bhoodies?\b/.test(q) ? "hoodie" : /\bshorts?\b/.test(q) ? "shorts"
    : /\b(trousers?|joggers?|pants)\b/.test(q) ? "trousers" : /\b(tees?|shirts?)\b/.test(q) ? "tee" : undefined;
  const fit = /\bwomens?\b/.test(q) ? "women" : /\bmens?\b/.test(q) ? "men" : undefined;
  return { garment, fit };
}
