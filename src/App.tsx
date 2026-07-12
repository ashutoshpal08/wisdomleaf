/**
 * App shell for the revenue aggregator.
 * Loads all branch APIs, then shows a searchable product → revenue table.
 */
import { SearchBar, ProductTable, TotalBanner } from "./components/ProductList";
import { useBranchProducts, useProductFilter } from "./hooks/useProducts";
import "./App.css";

/** Shown until every branch JSON has finished loading (no partial data). */
function LoadingState() {
  return (
    <div className="status-panel" role="status">
      <div className="spinner" aria-hidden="true" />
      {/* Exact "Loading..." text is asserted by tests */}
      <p>Loading...</p>
    </div>
  );
}

interface ErrorStateProps {
  message: string;
}

function ErrorState({ message }: ErrorStateProps) {
  return (
    <div className="status-panel status-panel--error" role="alert">
      <p>Couldn’t load branch data.</p>
      <p className="empty-hint">{message}</p>
    </div>
  );
}

export default function App() {
  // Fetch + merge branch products (replaces class componentDidMount)
  const { products, isLoading, error } = useBranchProducts();

  // Case-insensitive name filter; total updates with the visible rows
  const {
    filter,
    setFilter,
    visibleProducts,
    totalRevenue,
    isFiltered,
  } = useProductFilter(products);

  if (isLoading) {
    return (
      <div className="app">
        <Header />
        <LoadingState />
      </div>
    );
  }

  if (error) {
    return (
      <div className="app">
        <Header />
        <ErrorState message={error} />
      </div>
    );
  }

  return (
    <div className="app">
      <Header />

      <main className="product-list">
        {/* Live total so users see the impact of filtering without scrolling */}
        <TotalBanner totalRevenue={totalRevenue} isFiltered={isFiltered} />

        <SearchBar
          value={filter}
          onChange={setFilter}
          onClear={() => setFilter("")}
          resultCount={visibleProducts.length}
          totalCount={products.length}
        />

        <ProductTable products={visibleProducts} totalRevenue={totalRevenue} />
      </main>
    </div>
  );
}

function Header() {
  return (
    <header className="app-header">
      <p className="eyebrow">Store intelligence</p>
      <h1 className="brand">Wowcher</h1>
      <p className="tagline">
        Merged product revenue across every branch — search, sort, and totals in
        one place.
      </p>
    </header>
  );
}
