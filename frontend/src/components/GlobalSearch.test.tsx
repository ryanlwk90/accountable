import { act, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { user } from "../test-utils";
import { GlobalSearch } from "./GlobalSearch";

const mockApi = vi.fn();

vi.mock("../lib/api", () => ({
  api: (...args: unknown[]) => mockApi(...args),
}));

beforeEach(() => {
  mockApi.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
});

function renderSearch() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<GlobalSearch />} />
        <Route path="/organizations/:id" element={<p>Organization detail page</p>} />
        <Route path="/contacts/:id" element={<p>Contact detail page</p>} />
        <Route path="/deals/:id" element={<p>Deal detail page</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("GlobalSearch", () => {
  it("queries search after debounce and renders grouped results", async () => {
    mockApi.mockResolvedValue({
      organizations: [{ id: 1, name: "Acme Corp" }],
      contacts: [{ id: 2, name: "Alice Acme" }],
      deals: [{ id: 3, name: "Acme Deal" }],
    });

    renderSearch();
    const input = screen.getByRole("searchbox", { name: "Search" });
    await user().type(input, "acme");

    expect(await screen.findByText("Organizations")).toBeTruthy();
    expect(screen.getByText("Acme Corp")).toBeTruthy();
    expect(screen.getByText("Contacts")).toBeTruthy();
    expect(screen.getByText("Alice Acme")).toBeTruthy();
    expect(screen.getByText("Deals")).toBeTruthy();
    expect(screen.getByText("Acme Deal")).toBeTruthy();
    expect(mockApi).toHaveBeenCalledWith(
      "/search?q=acme",
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it("navigates to the selected record on click", async () => {
    mockApi.mockResolvedValue({
      organizations: [],
      contacts: [{ id: 42, name: "Bob Builder" }],
      deals: [],
    });

    renderSearch();
    const input = screen.getByRole("searchbox", { name: "Search" });
    await user().type(input, "bob");

    const item = await screen.findByRole("button", { name: "Bob Builder" });
    await user().click(item);

    expect(screen.getByText("Contact detail page")).toBeTruthy();
  });

  it("shows No matches when search returns empty lists", async () => {
    mockApi.mockResolvedValue({
      organizations: [],
      contacts: [],
      deals: [],
    });

    renderSearch();
    const input = screen.getByRole("searchbox", { name: "Search" });
    await user().type(input, "nothing");

    await act(async () => {
      await new Promise((r) => setTimeout(r, 200));
    });

    expect(screen.getByText("No matches")).toBeTruthy();
  });
});
