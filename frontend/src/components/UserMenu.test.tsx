import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { THEME_KEY } from "../lib/theme";
import { UserMenu } from "./UserMenu";

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  vi.restoreAllMocks();
});

describe("UserMenu", () => {
  it("renders user initials from email", () => {
    render(<UserMenu email="alice.smith@example.com" />);
    expect(screen.getByRole("button", { name: "User menu" }).textContent).toBe("AS");
  });

  it("switches between Light, Dark, and System, persisting to localStorage and following prefers-color-scheme", () => {
    let matchesDark = false;
    let changeListener: (() => void) | null = null;

    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation((query: string) => ({
        get matches() {
          return query === "(prefers-color-scheme: dark)" ? matchesDark : false;
        },
        media: query,
        addEventListener: (_event: string, listener: () => void) => {
          changeListener = listener;
        },
        removeEventListener: vi.fn(),
      })),
    );

    render(<UserMenu email="alice@example.com" />);

    fireEvent.click(screen.getByRole("button", { name: "User menu" }));

    fireEvent.click(screen.getByRole("menuitemradio", { name: "Dark" }));
    expect(localStorage.getItem(THEME_KEY)).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");

    fireEvent.click(screen.getByRole("menuitemradio", { name: "Light" }));
    expect(localStorage.getItem(THEME_KEY)).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");

    fireEvent.click(screen.getByRole("menuitemradio", { name: "System" }));
    expect(localStorage.getItem(THEME_KEY)).toBe("system");
    expect(document.documentElement.dataset.theme).toBe("light");

    act(() => {
      matchesDark = true;
      changeListener?.();
    });
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("calls onSignOut when Sign out is clicked", () => {
    const onSignOut = vi.fn();
    render(<UserMenu email="alice@example.com" onSignOut={onSignOut} />);

    fireEvent.click(screen.getByRole("button", { name: "User menu" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Sign out" }));

    expect(onSignOut).toHaveBeenCalledTimes(1);
  });
});
