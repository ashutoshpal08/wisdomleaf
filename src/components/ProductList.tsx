import { formatNumber } from "../utils/formatNumber";
import type { AggregatedProduct } from "../types";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  resultCount: number;
  totalCount: number;
}

/**
 * Search label + input stay on one row (inline), with a clear button and count.
 * Filter is case-insensitive; parent owns the filter string via onChange.
 */
function SearchBar({
  value,
  onChange,
  onClear,
  resultCount,
  totalCount,
}: SearchBarProps) {
  return (
    <div className="search-bar">
      <label htmlFor="product-search" className="search-label">
        Search Products
      </label>
      <div className="search-field">
        <span className="search-icon" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.75" />
            <path
              d="M11 11.5L14.25 14.75"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <input
          id="product-search"
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Type a product name…"
          autoComplete="off"
          spellCheck="false"
        />
        {value ? (
          <button
            type="button"
            className="clear-btn"
            onClick={onClear}
            aria-label="Clear search"
          >
            Clear
          </button>
        ) : null}
      </div>
      {/* Announces result count changes to assistive tech */}
      <p className="search-meta" aria-live="polite">
        Showing <strong>{resultCount}</strong> of <strong>{totalCount}</strong>{" "}
        products
      </p>
    </div>
  );
}

interface ProductTableProps {
  products: AggregatedProduct[];
  totalRevenue: number;
}

/**
 * Two-column table: product name | revenue.
 * Row key / data-product use the product name (stable across branches).
 */
function ProductTable({ products, totalRevenue }: ProductTableProps) {
  if (products.length === 0) {
    return (
      <div className="empty-state" role="status">
        <p>No products match your search.</p>
        <p className="empty-hint">Try a different name, like “pear” or “melon”.</p>
      </div>
    );
  }

  return (
    <div className="table-shell">
      <table>
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">Revenue</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.name} data-product={product.name}>
              <td>{product.name}</td>
              <td>{formatNumber(product.revenue)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td>Total</td>
            {/* Updates whenever the filter changes the visible set */}
            <td>{formatNumber(totalRevenue)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

interface TotalBannerProps {
  totalRevenue: number;
  isFiltered: boolean;
}

/** Prominent summary of revenue for the current (filtered) list. */
function TotalBanner({ totalRevenue, isFiltered }: TotalBannerProps) {
  return (
    <aside className="total-banner" aria-live="polite">
      <span className="total-label">
        {isFiltered ? "Filtered revenue" : "Total revenue"}
      </span>
      <strong className="total-value">{formatNumber(totalRevenue)}</strong>
    </aside>
  );
}

export { SearchBar, ProductTable, TotalBanner };
