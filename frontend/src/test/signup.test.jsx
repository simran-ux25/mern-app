import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { vi } from "vitest";
import Signup from "../pages/Signup";

const renderSignup = () =>
  render(
    <BrowserRouter>
      <Signup />
    </BrowserRouter>
  );

describe("Signup component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders signup page sections and form fields", () => {
    renderSignup();

    expect(
      screen.getByRole("heading", { name: /create account/i })
    ).toBeInTheDocument();

    expect(screen.getByPlaceholderText(/full name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/^password$/i)).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/confirm password/i)
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/initial balance/i)
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /sign up/i })
    ).toBeInTheDocument();
  });

  it("shows validation warning for invalid email", async () => {
    const user = userEvent.setup();
    renderSignup();

    await user.type(
      screen.getByPlaceholderText(/email/i),
      "test@invalid.com"
    );

    expect(screen.getByText("⚠️")).toBeInTheDocument();
  });

  it("shows error when passwords do not match", async () => {
    const user = userEvent.setup();
    renderSignup();

    await user.type(
      screen.getByPlaceholderText(/^password$/i),
      "Password@123"
    );

    await user.type(
      screen.getByPlaceholderText(/confirm password/i),
      "Different@123"
    );

    await user.click(
      screen.getByRole("button", { name: /sign up/i })
    );

    // ✅ correct: tooltip-based error
    const warning = screen.getByText("⚠️");
    expect(warning).toBeInTheDocument();
    expect(warning.closest("span")).toHaveAttribute(
      "data-tooltip",
      "Passwords do not match"
    );
  });

  it("submits signup form successfully and shows success message", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            account: { account_id: 999 },
          }),
      })
    );

    renderSignup();

    await user.type(screen.getByPlaceholderText(/full name/i), "John Doe");
    await user.type(screen.getByPlaceholderText(/email/i), "john@gmail.com");
    await user.type(
      screen.getByPlaceholderText(/^password$/i),
      "Password@123"
    );
    await user.type(
      screen.getByPlaceholderText(/confirm password/i),
      "Password@123"
    );
    await user.type(
      screen.getByPlaceholderText(/initial balance/i),
      "1000"
    );

    await user.click(
      screen.getByRole("button", { name: /sign up/i })
    );

    expect(
      await screen.findByText(/signup successful/i)
    ).toBeInTheDocument();
  });

  it("shows backend error message on signup failure", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: false,
        json: () =>
          Promise.resolve({
            message: "Signup failed",
          }),
      })
    );

    renderSignup();

    await user.type(screen.getByPlaceholderText(/full name/i), "John Doe");
    await user.type(screen.getByPlaceholderText(/email/i), "john@gmail.com");
    await user.type(
      screen.getByPlaceholderText(/^password$/i),
      "Password@123"
    );
    await user.type(
      screen.getByPlaceholderText(/confirm password/i),
      "Password@123"
    );
    await user.type(
      screen.getByPlaceholderText(/initial balance/i),
      "1000"
    );

    await user.click(
      screen.getByRole("button", { name: /sign up/i })
    );

    expect(
      await screen.findByText(/signup failed/i)
    ).toBeInTheDocument();
  });
});
