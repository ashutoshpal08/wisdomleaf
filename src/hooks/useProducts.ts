/**
 * Custom hooks for branch data and product filtering.
 * Functional replacements for class state + lifecycle methods.
 */
import { useEffect, useState } from "react";
import type { AggregatedProduct, BranchData } from "../types";
import {
  BRANCH_URLS,
  filterProducts,
  mergeProducts,
  sumRevenue,
} from "../utils/products";

/**
 * Loads all branch JSON files in parallel, then merges products.
 * Equivalent to componentDidMount + this.setState in a class component.
 */
export function useBranchProducts() {
  const [products, setProducts] = useState<AggregatedProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Ignore late responses if the component unmounts mid-request
    let cancelled = false;

    async function loadBranches() {
      try {
        // Wait for every branch before rendering (no partial tables)
        const responses = await Promise.all(
          BRANCH_URLS.map(async (url) => {
            const response = await fetch(url);
            if (!response.ok) {
              throw new Error(`Failed to load ${url}`);
            }
            return response.json() as Promise<BranchData>;
          })
        );

        if (!cancelled) {
          setProducts(mergeProducts(responses));
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load branch data", err);
          const message =
            err instanceof Error ? err.message : "Something went wrong";
          setError(message);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadBranches();

    // Cleanup: same role as componentWillUnmount
    return () => {
      cancelled = true;
    };
  }, []); // empty deps → run once on mount

  return { products, isLoading, error };
}

/**
 * Keeps filter text in state and derives the visible list + footer total.
 */
export function useProductFilter(products: AggregatedProduct[]) {
  const [filter, setFilter] = useState("");

  const visibleProducts = filterProducts(products, filter);
  // Footer total must reflect only currently displayed rows
  const totalRevenue = sumRevenue(visibleProducts);

  return {
    filter,
    setFilter,
    visibleProducts,
    totalRevenue,
    isFiltered: filter.trim().length > 0,
  };
}
