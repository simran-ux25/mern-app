import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import Cards from "../pages/cardpage";

describe("Cards component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("shows loading state and then renders cards", async () => {
    // mock backend response
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve([
            {
              id: 1,
              card_type: "visa",
              status: "active",
              card_number: "1234 5678 9012 3456",
            },
          ]),
      })
    );

    render(<Cards />);

    // 🔹 getBy → element MUST exist immediately
    expect(screen.getByText(/loading cards/i)).toBeInTheDocument();

    // 🔹 findBy → element appears AFTER async fetch
    expect(
      await screen.findByText(/1234 5678 9012 3456/i)
    ).toBeInTheDocument();
  });

  it("shows empty state when no cards are returned", async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      })
    );

    render(<Cards />);

    // 🔹 findBy → async UI update
    expect(
      await screen.findByText(/no cards found/i)
    ).toBeInTheDocument();
  });

  it("allows user to issue a new card", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn()
      // initial GET /cards
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      })
      // POST /cards
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ message: "Card issued" }),
      })
      // re-fetch cards
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [],
      });

    render(<Cards />);

    // 🔹 userEvent + await (from reference)
    await user.type(
      screen.getByPlaceholderText(/account id/i),
      "1"
    );

    // 🔹 getByRole preferred over testid
    await user.selectOptions(
      screen.getByRole("combobox"),
      "visa"
    );

    await user.click(
      screen.getByRole("button", { name: /issue card/i })
    );

    // 🔹 behavior-based assertion
    expect(fetch).toHaveBeenCalled();
  });

  it("prevents setting PIN if PIN is not exactly 4 digits", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve([
            {
              id: 1,
              card_type: "visa",
              status: "active",
              card_number: "1111 2222 3333 4444",
            },
          ]),
      })
    );

    render(<Cards />);

    // wait for card to appear
    await screen.findByText(/1111 2222 3333 4444/i);

    await user.click(
      screen.getByRole("button", { name: /set pin/i })
    );

    await user.type(
      screen.getByPlaceholderText(/4-digit pin/i),
      "12"
    );

    await user.click(
      screen.getByRole("button", { name: /save/i })
    );

    // 🔹 getBy → error MUST exist
    expect(
      screen.getByText(/pin must be exactly 4 digits/i)
    ).toBeInTheDocument();
  });
});
