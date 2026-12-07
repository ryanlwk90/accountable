import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import * as supabase from "../lib/supabase";
import { SignIn } from "./SignIn";

describe("SignIn", () => {
  it("renders email and password fields with a sign in button", () => {
    render(<SignIn />);

    expect(screen.getByLabelText("Email")).toBeTruthy();
    expect(screen.getByLabelText("Password")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeTruthy();
  });

  it("shows a validation error when submitted without email or password", async () => {
    const user = userEvent.setup();
    render(<SignIn />);

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(screen.getByRole("alert").textContent).toBe("Enter your email and password.");
  });

  it("shows an auth error when sign-in fails", async () => {
    const user = userEvent.setup();
    vi.spyOn(supabase, "signInWithPassword").mockResolvedValueOnce({
      error: "Invalid login credentials",
    });

    render(<SignIn />);

    await user.type(screen.getByLabelText("Email"), "alex@company.com");
    await user.type(screen.getByLabelText("Password"), "wrong-password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toBe("Invalid login credentials");
  });

  it("signs in with trimmed email and password on submit", async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(supabase, "signInWithPassword").mockResolvedValueOnce({ error: null });

    render(<SignIn />);

    await user.type(screen.getByLabelText("Email"), "  alex@company.com  ");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => {
      expect(spy).toHaveBeenCalledWith("alex@company.com", "secret123");
    });
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
