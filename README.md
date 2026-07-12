# Revenue Aggregator

Vite + React + TypeScript MVP that merges product revenue across Wowcher store branches.

## Setup

```bash
npm install
npm start
npm test
```

- App: [http://localhost:5173](http://localhost:5173)
- Tests run with Vitest in watch mode (`npm test`). Use `npm run test:run` for a single pass.
- Type-check: `npm run typecheck`

## Features

- Loads `/api/branch1.json`, `/api/branch2.json`, and `/api/branch3.json` together
- Merges duplicate products and sums revenue (`unitPrice * sold`)
- Alphabetically sorted product table
- Case-insensitive search with live totals
- Uses `formatNumber` for all money display

## Folder architecture

```text
wisdomleaf/
├── index.html                 # Vite HTML shell; mounts the React app
├── package.json               # Scripts and dependencies
├── tsconfig.json              # TypeScript compiler options (app)
├── tsconfig.node.json         # TypeScript options for Vite config
├── vite.config.ts             # Vite + Vitest configuration
├── public/
│   └── api/
│       ├── branch1.json       # Branch product fixtures (static API)
│       ├── branch2.json
│       └── branch3.json
└── src/
    ├── index.tsx              # React entry point (createRoot)
    ├── vite-env.d.ts          # Vite client type references
    ├── types.ts               # Shared domain types (Branch, Product, etc.)
    ├── index.css              # Global page styles (background, fonts)
    ├── App.tsx                # Main screen: loading, error, layout
    ├── App.css                # App / table / search UI styles
    ├── App.test.tsx           # End-to-end behaviour tests
    ├── components/
    │   └── ProductList.tsx    # SearchBar, ProductTable, TotalBanner
    ├── hooks/
    │   └── useProducts.ts     # Data fetch (useEffect) + filter state
    ├── utils/
    │   ├── formatNumber.ts    # Number formatting helper (brief requirement)
    │   └── products.ts        # Merge, filter, and sum revenue logic
    └── test/
        └── setup.ts           # Vitest / Testing Library setup
```

### How the pieces fit

| Layer | Role |
|--------|------|
| `public/api` | Static JSON served as `/api/branch*.json` — fetched at runtime |
| `types.ts` | Shared TypeScript interfaces for API and UI models |
| `utils/` | Pure business logic (no React): merge branches, filter names, totals |
| `hooks/` | Side effects and state: load all branches once, keep search text |
| `components/` | Presentational UI building blocks |
| `App.tsx` | Wires hooks + components; decides loading / error / main view |
| `App.test.tsx` | Asserts loading, sort order, totals, and filter behaviour |

**Data flow:** `fetch` branch JSON → `mergeProducts` → `useProductFilter` → `ProductTable` + totals (via `formatNumber`).
