import { useState, useEffect } from "react";

// ALWAYS go through ingress
const API_BASE = "/api";

const Cards = () => {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [newCard, setNewCard] = useState({
    account_id: "",
    card_type: "",
  });

  const [pin, setPin] = useState("");
  const [selectedCard, setSelectedCard] = useState(null);
  const [pinError, setPinError] = useState("");

  /* ================= FETCH CARDS ================= */
  const fetchCards = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_BASE}/cards`, {
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || data.error || "Failed to fetch cards"
        );
      }

      // 🔒 DEFENSIVE: supports ALL common backend shapes
      if (Array.isArray(data)) {
        setCards(data);
      } else if (Array.isArray(data.data)) {
        setCards(data.data);
      } else if (Array.isArray(data.cards)) {
        setCards(data.cards);
      } else {
        setCards([]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
  }, []);

  /* ================= ISSUE CARD ================= */
  const handleIssueCard = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`${API_BASE}/cards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(newCard),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || data.error || "Failed to issue card"
        );
      }

      setNewCard({ account_id: "", card_type: "" });
      fetchCards();
    } catch (err) {
      setError(err.message);
    }
  };

  /* ================= SET PIN ================= */
  const handleSetPin = async (cardId) => {
    setPinError("");

    if (pin.length !== 4) {
      setPinError("PIN must be exactly 4 digits");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/cards/${cardId}/set-pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ pin }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || data.error || "Failed to set PIN"
        );
      }

      setPin("");
      setSelectedCard(null);
      fetchCards();
    } catch (err) {
      setPinError(err.message);
    }
  };

  /* ================= STATUS CHANGE ================= */
  const handleStatusChange = async (cardId, action) => {
    if (!window.confirm(`Are you sure you want to ${action} this card?`)) return;

    try {
      const res = await fetch(`${API_BASE}/cards/${cardId}/${action}`, {
        method: "POST",
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || data.error || "Action failed"
        );
      }

      fetchCards();
    } catch (err) {
      alert(err.message);
    }
  };

  /* ================= UI ================= */
  return (
    <div className="flex flex-col gap-10 p-6 bg-gray-50 rounded-xl shadow-sm">

      {/* ISSUE CARD */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">Issue New Card 💳</h2>

        <form onSubmit={handleIssueCard} className="flex flex-col gap-3">
          <input
            className="border p-2 rounded"
            placeholder="Account ID"
            value={newCard.account_id}
            onChange={(e) =>
              setNewCard({ ...newCard, account_id: e.target.value })
            }
            required
          />

          <select
            className="border p-2 rounded"
            value={newCard.card_type}
            onChange={(e) =>
              setNewCard({ ...newCard, card_type: e.target.value })
            }
            required
          >
            <option value="">Select Card Type</option>
            <option value="visa">Visa</option>
            <option value="mastercard">MasterCard</option>
          </select>

          <button className="bg-indigo-600 text-white px-4 py-2 rounded">
            Issue Card
          </button>
        </form>

        {error && <div className="text-red-600 mt-3">❌ {error}</div>}
      </div>

      {/* CARDS */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">Your Cards 🪪</h2>

        {loading && <p>Loading cards...</p>}
        {!loading && cards.length === 0 && (
          <p className="text-gray-500">No cards found</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card) => (
            <div
              key={card.id}
              className="border rounded-xl p-5 h-56 flex flex-col justify-between bg-gray-50 shadow-sm"
            >
              {/* TOP */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold uppercase text-indigo-600">
                    {card.card_type}
                  </span>
                  <span className="text-xs text-gray-500">
                    {card.status}
                  </span>
                </div>

                <p className="font-mono tracking-widest text-lg">
                  {card.card_number}
                </p>
              </div>

              {/* ACTIONS */}
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => setSelectedCard(card.id)}
                  className="text-sm bg-gray-200 px-3 py-2 rounded"
                >
                  Set PIN
                </button>

                {card.status !== "frozen" && (
                  <button
                    onClick={() => handleStatusChange(card.id, "freeze")}
                    className="text-sm bg-red-500 text-white px-3 py-2 rounded"
                  >
                    Freeze Card
                  </button>
                )}
              </div>

              {/* PIN */}
              {selectedCard === card.id && (
                <div className="mt-2 border-t pt-2 flex flex-col gap-2">
                  <input
                    className="border p-2 rounded"
                    placeholder="4-digit PIN"
                    value={pin}
                    onChange={(e) =>
                      setPin(e.target.value.replace(/\D/g, ""))
                    }
                    maxLength={4}
                  />

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSetPin(card.id)}
                      className="bg-indigo-600 text-white px-3 py-1 rounded"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setSelectedCard(null);
                        setPin("");
                        setPinError("");
                      }}
                      className="bg-gray-300 px-3 py-1 rounded"
                    >
                      Cancel
                    </button>
                  </div>

                  {pinError && (
                    <div className="text-red-600 text-sm">
                      ❌ {pinError}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Cards;
