/**
 * Pure helpers for branch product aggregation.
 * Kept separate from React so logic is easy to test and reuse.
 */
import type { AggregatedProduct, BranchData } from "../types";

/** Hardcoded branch endpoints (dynamic discovery is out of scope for the MVP). */
export const BRANCH_URLS = [
  "/api/branch1.json",
  "/api/branch2.json",
  "/api/branch3.json",
] as const;

/**
 * Merge products sold across branches.
 * Same product name → sum of (unitPrice * sold) from every branch.
 * Result is sorted A–Z by product name.
 */
export function mergeProducts(branches: BranchData[]): AggregatedProduct[] {
  const revenueByName: Record<string, number> = {};

  branches.forEach((branch) => {
    branch.products.forEach(({ name, unitPrice, sold }) => {
      // Revenue for one branch line item
      revenueByName[name] = (revenueByName[name] || 0) + unitPrice * sold;
    });
  });

  return Object.keys(revenueByName)
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({
      name,
      revenue: revenueByName[name],
    }));
}

/**
 * Case-insensitive substring match on product name.
 * Empty / whitespace-only filter returns the full list.
 */
export function filterProducts(
  products: AggregatedProduct[],
  filter: string
): AggregatedProduct[] {
  const query = filter.trim().toLowerCase();
  if (!query) return products;
  return products.filter((product) =>
    product.name.toLowerCase().includes(query)
  );
}

/** Sum revenues for the currently visible (possibly filtered) products. */
export function sumRevenue(products: AggregatedProduct[]): number {
  return products.reduce((sum, product) => sum + product.revenue, 0);
}
