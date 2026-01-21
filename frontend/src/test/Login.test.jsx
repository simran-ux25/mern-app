import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { vi } from "vitest";
import Login from "../pages/Login";

// helper because Login uses <Link />
const renderLogin = () =>
  render(
    <BrowserRouter>
      <Login />
    </BrowserRouter>
  );

describe("Login component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders login form fields", () => {
    renderLogin();

    // getBy* → elements MUST exist immediately
    expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/account id/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign in/i })
    ).toBeInTheDocument();
  });

  it("shows validation warning for invalid email", async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(
      screen.getByPlaceholderText(/email/i),
      "test@invalid.com"
    );

    // user-visible feedback
    expect(screen.getByText("⚠️")).toBeInTheDocument();
  });

  it("redirects user on successful login", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ message: "success" }),
      })
    );

    // mock redirect
    delete window.location;
    window.location = { href: "" };

    renderLogin();

    await user.type(screen.getByPlaceholderText(/email/i), "test@gmail.com");
    await user.type(screen.getByPlaceholderText(/password/i), "password123");
    await user.type(screen.getByPlaceholderText(/account id/i), "1");

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    // findBy / waitFor replacement → async UI change
    expect(
      await screen.findByText(/sign in to your account/i)
    ).toBeInTheDocument();

    expect(fetch).toHaveBeenCalledOnce();
    expect(window.location.href).toBe("/dashboard");
  });

  it("shows backend error message on failed login", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: false,
        json: () => Promise.resolve({ error: "Invalid credentials" }),
      })
    );

    renderLogin();

    await user.type(screen.getByPlaceholderText(/email/i), "test@gmail.com");
    await user.type(screen.getByPlaceholderText(/password/i), "wrongpass");
    await user.type(screen.getByPlaceholderText(/account id/i), "1");

    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    // findBy → async backend response
    expect(
      await screen.findByText(/invalid credentials/i)
    ).toBeInTheDocument();
  });
});
