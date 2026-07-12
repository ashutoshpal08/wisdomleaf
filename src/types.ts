/** Product line item as returned by each branch API. */
export interface BranchProduct {
  id: string;
  name: string;
  unitPrice: number;
  sold: number;
}

/** One store branch payload from `/api/branch*.json`. */
export interface BranchData {
  branchId: string;
  products: BranchProduct[];
}

/** Aggregated product after merging revenue across branches. */
export interface AggregatedProduct {
  name: string;
  revenue: number;
}
