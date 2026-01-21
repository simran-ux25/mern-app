import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import Dashboard from "../pages/Dashboard";

// ✅ Mock child pages (Dashboard is NOT responsible for their logic)
vi.mock("../pages/accounts", () => ({
  default: () => <div>Accounts Page</div>,
}));

vi.mock("../pages/transactionpage", () => ({
  default: () => <div>Transactions Page</div>,
}));

vi.mock("../pages/cardpage", () => ({
  default: () => <div>Cards Page</div>,
}));

describe("Dashboard component", () => {
  it("renders dashboard heading and tab buttons", () => {
    render(<Dashboard />);

    // heading
    expect(
      screen.getByRole("heading", { name: /horizon dashboard/i })
    ).toBeInTheDocument();

    // tabs (buttons)
    expect(
      screen.getByRole("button", { name: /accounts/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /transactions/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /cards/i })
    ).toBeInTheDocument();
  });

  it("shows Accounts section by default", () => {
    render(<Dashboard />);

    // default tab content
    expect(
      screen.getByText(/accounts page/i)
    ).toBeInTheDocument();
  });

  it("switches to Transactions when Transactions tab is clicked", async () => {
    const user = userEvent.setup();
    render(<Dashboard />);

    await user.click(
      screen.getByRole("button", { name: /transactions/i })
    );

    expect(
      screen.getByText(/transactions page/i)
    ).toBeInTheDocument();
  });

  it("switches to Cards when Cards tab is clicked", async () => {
    const user = userEvent.setup();
    render(<Dashboard />);

    await user.click(
      screen.getByRole("button", { name: /cards/i })
    );

    expect(
      screen.getByText(/cards page/i)
    ).toBeInTheDocument();
  });
});
