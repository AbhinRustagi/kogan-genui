import type { ExtractedProduct } from "@/stores/app-store";

/**
 * Extract product data from OpenUI Lang text.
 * Looks for variable assignments that contain product-like objects
 * (objects with id, name, brand, price fields).
 */
export function extractProductsFromResponse(text: string): ExtractedProduct[] {
  const products: ExtractedProduct[] = [];
  const seen = new Set<string>();

  // Match variable assignments that look like product objects:
  // productN = {id: "...", name: "...", brand: "...", price: NNN, ...}
  const assignmentPattern = /\w+\s*=\s*\{[^}]*id:\s*"([^"]+)"[^}]*name:\s*"([^"]*)"[^}]*\}/g;
  let match;

  while ((match = assignmentPattern.exec(text)) !== null) {
    const fullMatch = match[0];
    const id = match[1];

    if (seen.has(id)) continue;

    const name = extractField(fullMatch, "name");
    const brand = extractField(fullMatch, "brand");
    const priceStr = extractNumericField(fullMatch, "price");
    const originalPriceStr = extractNumericField(fullMatch, "originalPrice");
    const ratingStr = extractNumericField(fullMatch, "rating");
    const reviewCountStr = extractNumericField(fullMatch, "reviewCount");
    const image = extractField(fullMatch, "image");

    if (!name || !priceStr) continue;

    seen.add(id);
    products.push({
      id,
      name,
      brand: brand || "",
      price: parseFloat(priceStr),
      originalPrice: originalPriceStr ? parseFloat(originalPriceStr) : undefined,
      rating: ratingStr ? parseFloat(ratingStr) : 0,
      reviewCount: reviewCountStr ? parseInt(reviewCountStr) : 0,
      image: image || "",
    });
  }

  return products;
}

function extractField(text: string, field: string): string | null {
  const pattern = new RegExp(`${field}:\\s*"([^"\\\\]*(?:\\\\.[^"\\\\]*)*)"`);
  const match = text.match(pattern);
  return match ? match[1].replace(/\\"/g, '"') : null;
}

function extractNumericField(text: string, field: string): string | null {
  const pattern = new RegExp(`${field}:\\s*([\\d.]+)`);
  const match = text.match(pattern);
  return match ? match[1] : null;
}

/**
 * Extract user brief from conversation messages.
 * Parses the first user message for budget mentions and key needs.
 */
export function extractBriefFromMessages(
  messages: Array<{ role: string; content: string }>,
): { budget?: string; needs: string[] } {
  const userMessages = messages
    .filter((m) => m.role === "user")
    .map((m) => (typeof m.content === "string" ? m.content : String(m.content)));

  if (userMessages.length === 0) return { needs: [] };

  const allText = userMessages.join(" ");

  // Extract budget
  let budget: string | undefined;
  const budgetMatch = allText.match(/\$[\d,]+(?:\s*[-–]\s*\$[\d,]+)?/);
  if (budgetMatch) {
    budget = budgetMatch[0];
  } else {
    const budgetWordMatch = allText.match(/budget[:\s]+(?:around\s+|about\s+)?\$?[\d,]+/i);
    if (budgetWordMatch) budget = budgetWordMatch[0];
  }

  // Extract needs as short phrases
  const needs: string[] = [];
  const needPatterns = [
    /(?:need|looking for|want)\s+(.{5,40}?)(?:[,.]|$)/gi,
    /(?:for|mainly)\s+(.{5,30}?)(?:[,.]|$)/gi,
  ];

  for (const pattern of needPatterns) {
    let m;
    while ((m = pattern.exec(allText)) !== null) {
      const need = m[1].trim();
      if (need.length > 4 && need.length < 50 && !needs.includes(need)) {
        needs.push(need);
      }
      if (needs.length >= 5) break;
    }
    if (needs.length >= 5) break;
  }

  // Fallback: use first user message as a single need
  if (needs.length === 0 && userMessages[0]) {
    const first = userMessages[0];
    needs.push(first.length > 60 ? first.slice(0, 57) + "..." : first);
  }

  return { budget, needs };
}
