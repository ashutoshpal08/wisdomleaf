/**
 * App-level tests (Vitest + Testing Library).
 * Covers loading, merged totals, alphabetical order, and case-insensitive filter.
 */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import type { BranchData } from "./types";
import branch1 from "../public/api/branch1.json";
import branch2 from "../public/api/branch2.json";
import branch3 from "../public/api/branch3.json";

// Map both relative and absolute fetch URLs used by the app / older tests
const responses: Record<string, BranchData> = {
  "api/branch1.json": branch1,
  "api/branch2.json": branch2,
  "api/branch3.json": branch3,
  "/api/branch1.json": branch1,
  "/api/branch2.json": branch2,
  "/api/branch3.json": branch3,
};

beforeEach(() => {
  // Stub fetch so tests do not hit the real network
  vi.stubGlobal(
    "fetch",
    vi.fn((endpoint: string) =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(responses[endpoint]),
      })
    )
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

async function waitForTable() {
  return screen.findByRole("table");
}

describe("Revenue aggregator", () => {
  it("renders without crashing", async () => {
    render(<App />);
    await waitForTable();
  });

  it("renders loading text initially", async () => {
    render(<App />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    await waitForTable();
  });

  it("renders a table after data load", async () => {
    render(<App />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(await waitForTable()).toBeInTheDocument();
  });

  // Spot-check alphabetical order after merge (row indices from the brief's fixtures)
  it("renders rows with product name as key", async () => {
    render(<App />);
    const table = await waitForTable();
    const rows = within(table)
      .getAllByRole("row")
      .filter((row) => row.closest("tbody"));

    expect(rows[56]).toHaveAttribute("data-product", "Hominy");
    expect(rows[73]).toHaveAttribute("data-product", "Lychee");
  });

  it("calculates total revenue of all branches", async () => {
    render(<App />);
    const table = await waitForTable();
    const tfoot = table.querySelector("tfoot");
    expect(tfoot).not.toBeNull();
    const footerCells = within(tfoot as HTMLElement).getAllByRole("cell");
    expect(footerCells[1]).toHaveTextContent("2,102,619.44");
  });

  // "pear" is case-insensitive and must update the footer total
  it("filters the displayed products", async () => {
    const user = userEvent.setup();
    render(<App />);
    await waitForTable();

    await user.type(screen.getByLabelText(/search products/i), "pear");

    const table = screen.getByRole("table");
    const tfoot = table.querySelector("tfoot");
    expect(tfoot).not.toBeNull();
    const footerCells = within(tfoot as HTMLElement).getAllByRole("cell");
    expect(footerCells[1]).toHaveTextContent("60,681.02");
  });
});
