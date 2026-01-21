import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import Accounts from "../pages/accounts";

describe("Accounts component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders all main sections", () => {
    render(<Accounts />);

    // ✅ Use heading role to avoid duplicate text ambiguity
    expect(
      screen.getByRole("heading", { name: /create account/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /get account/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /my accounts/i })
    ).toBeInTheDocument();
  });

  it("creates a new account successfully", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            account_id: 101,
            balance: 5000,
          }),
      })
    );

    render(<Accounts />);

    await user.type(
      screen.getByPlaceholderText(/initial balance/i),
      "5000"
    );

    await user.click(
      screen.getByRole("button", { name: /create account/i })
    );

    expect(
      await screen.findByText(/account id: 101/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/₹5000/i)
    ).toBeInTheDocument();
  });

  it("fetches an account by id", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            account_id: 5,
            balance: 2500,
          }),
      })
    );

    render(<Accounts />);

    await user.type(
      screen.getByPlaceholderText(/account id/i),
      "5"
    );

    await user.click(
      screen.getByRole("button", { name: /fetch/i })
    );

    expect(
      await screen.findByText(/account 5: ₹2500/i)
    ).toBeInTheDocument();
  });

  it("loads logged-in user's accounts", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            accounts: [
              { account_id: 1, balance: 1000 },
              { account_id: 2, balance: 2000 },
            ],
          }),
      })
    );

    render(<Accounts />);

    await user.click(
      screen.getByRole("button", { name: /load my accounts/i })
    );

    expect(
      await screen.findByText(/account 1: ₹1000/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/account 2: ₹2000/i)
    ).toBeInTheDocument();
  });
});
