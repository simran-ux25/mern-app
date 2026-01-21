import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import Transactions from "../pages/transactionpage";

/* ---------------- helpers ---------------- */

const mockInitialFetches = () => {
  global.fetch = vi.fn()
    // fetchCards
    .mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          id: 1,
          card_number: "1111222233334444",
          card_type: "visa",
        },
      ],
    })
    // fetchScheduled
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ transfers: [] }),
    });
};

describe("Transactions component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  /* ---------------- render ---------------- */

  it("renders all main sections", async () => {
    mockInitialFetches();

    render(<Transactions />);

    expect(
      await screen.findByRole("heading", { name: /transfer funds/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /transaction history/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /schedule transfer/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /upcoming transfers/i })
    ).toBeInTheDocument();
  });

  /* ---------------- upcoming ---------------- */

  it("shows 'No scheduled transfers' when none exist", async () => {
    mockInitialFetches();

    render(<Transactions />);

    expect(
      await screen.findByText(/no scheduled transfers/i)
    ).toBeInTheDocument();
  });

  /* ---------------- transfer ---------------- */

  it("submits transfer successfully", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn()
      // fetchCards
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            id: 1,
            card_number: "1111222233334444",
            card_type: "visa",
          },
        ],
      })
      // fetchScheduled
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transfers: [] }),
      })
      // transfer
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      });

    render(<Transactions />);

    const transferSection = screen
      .getByRole("heading", { name: /transfer funds/i })
      .closest("div");

    const transfer = within(transferSection);

    await user.type(
      transfer.getByPlaceholderText(/to account id/i),
      "2"
    );

    await user.type(
      transfer.getByPlaceholderText(/^amount$/i),
      "500"
    );

    await user.selectOptions(
      transfer.getByRole("combobox"),
      "1111222233334444"
    );

    await user.type(transfer.getByPlaceholderText(/cvv/i), "123");
    await user.type(transfer.getByPlaceholderText(/pin/i), "1234");

    await user.click(
      transfer.getByRole("button", { name: /^transfer$/i })
    );

    expect(
      await screen.findByText(/transfer successful/i)
    ).toBeInTheDocument();
  });

  /* ---------------- history ---------------- */

  it("fetches transaction history for an account", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn()
      // fetchCards
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      })
      // fetchScheduled
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transfers: [] }),
      })
      // history
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: [
            {
              id: 1,
              from_account: 1,
              amount: 200,
              status: "completed",
            },
          ],
        }),
      });

    render(<Transactions />);

    const historySection = screen
      .getByRole("heading", { name: /transaction history/i })
      .closest("div");

    const history = within(historySection);

    await user.type(
      history.getByPlaceholderText(/account id/i),
      "1"
    );

    await user.click(
      history.getByRole("button", { name: /fetch/i })
    );

    // ✅ FIX: multiple ₹200 are expected
    const amounts = await screen.findAllByText(/₹\s*200/i);
    expect(amounts.length).toBeGreaterThan(0);
  });

  /* ---------------- schedule ---------------- */

  it("schedules a transfer successfully", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn()
      // fetchCards
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      })
      // fetchScheduled
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transfers: [] }),
      })
      // schedule
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      })
      // re-fetch scheduled
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ transfers: [] }),
      });

    render(<Transactions />);

    const scheduleSection = screen
      .getByRole("heading", { name: /schedule transfer/i })
      .closest("div");

    const schedule = within(scheduleSection);

    await user.type(
      schedule.getByPlaceholderText(/to account$/i),
      "5"
    );

    await user.type(
      schedule.getByPlaceholderText(/^amount$/i),
      "1000"
    );

    await user.type(
      schedule.getByDisplayValue(""),
      "2026-01-01T10:00"
    );

    await user.click(
      schedule.getByRole("button", { name: /schedule/i })
    );

    expect(
      await screen.findByText(/transfer scheduled/i)
    ).toBeInTheDocument();
  });
});
