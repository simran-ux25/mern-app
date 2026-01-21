import { useState, useEffect } from "react";

const API_BASE = "/api/transactions";

const Transactions = () => {
  /* ================= TRANSFER ================= */
  const [toAcc, setToAcc] = useState("");
  const [amount, setAmount] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cvv, setCvv] = useState("");
  const [pin, setPin] = useState("");
  const [note, setNote] = useState("");
  const [transferMsg, setTransferMsg] = useState("");
  const [transferError, setTransferError] = useState("");
  const [loadingTransfer, setLoadingTransfer] = useState(false);

  const [cards, setCards] = useState([]);

  /* ================= HISTORY ================= */
  const [historyInputAccountId, setHistoryInputAccountId] = useState("");
  const [activeHistoryAccountId, setActiveHistoryAccountId] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyError, setHistoryError] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(false);

  /* ================= SCHEDULE ================= */
  const [schedTo, setSchedTo] = useState("");
  const [schedAmount, setSchedAmount] = useState("");
  const [schedDate, setSchedDate] = useState("");
  const [schedMsg, setSchedMsg] = useState("");
  const [schedError, setSchedError] = useState("");
  const [loadingSched, setLoadingSched] = useState(false);

  /* ================= UPCOMING ================= */
  const [scheduled, setScheduled] = useState([]);
  const [scheduledError, setScheduledError] = useState("");
  const [loadingScheduled, setLoadingScheduled] = useState(false);

  /* ================= FETCH CARDS ================= */
  const fetchCards = async () => {
    try {
      const res = await fetch("/api/cards", { credentials: "include" });
      const data = await res.json();
      if (!res.ok) throw new Error("Failed to fetch cards");
      setCards(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error("Card fetch failed:", err);
    }
  };

  /* ================= FETCH UPCOMING ================= */
  const fetchScheduled = async () => {
    try {
      setLoadingScheduled(true);
      const res = await fetch(`${API_BASE}/scheduled`, {
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error("Failed");
      setScheduled(data.transfers || []);
    } catch (err) {
      setScheduledError(err.message);
    } finally {
      setLoadingScheduled(false);
    }
  };

  useEffect(() => {
    fetchCards();
    fetchScheduled();
  }, []);

  /* ================= TRANSFER ================= */
  const handleTransfer = async (e) => {
    e.preventDefault();
    setTransferMsg("");
    setTransferError("");
    setLoadingTransfer(true);

    try {
      const res = await fetch(`${API_BASE}/transfer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          to_account_id: Number(toAcc),
          amount: Number(amount),
          card_number: cardNumber,
          cvv,
          pin,
          note,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Transfer failed");

      setTransferMsg("✅ Transfer successful");
      setToAcc("");
      setAmount("");
      setCardNumber("");
      setCvv("");
      setPin("");
      setNote("");
    } catch (err) {
      setTransferError(err.message);
    } finally {
      setLoadingTransfer(false);
    }
  };

  /* ================= HISTORY ================= */
  const fetchHistory = async (e) => {
    e.preventDefault();
    setHistory([]);
    setHistoryError("");
    setLoadingHistory(true);

    try {
      const res = await fetch(
        `${API_BASE}/history/${historyInputAccountId}?type=account`,
        { credentials: "include" }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");

      setHistory(data.data || []);
      setActiveHistoryAccountId(historyInputAccountId);
      setHistoryInputAccountId("");
    } catch (err) {
      setHistoryError(err.message);
    } finally {
      setLoadingHistory(false);
    }
  };

  /* ================= SCHEDULE ================= */
  const handleSchedule = async (e) => {
    e.preventDefault();
    setSchedMsg("");
    setSchedError("");
    setLoadingSched(true);

    try {
      const res = await fetch(`${API_BASE}/schedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          to_account: Number(schedTo),
          amount: Number(schedAmount),
          schedule_date: schedDate,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Scheduling failed");

      setSchedMsg("✅ Transfer scheduled");
      setSchedTo("");
      setSchedAmount("");
      setSchedDate("");
      fetchScheduled();
    } catch (err) {
      setSchedError(err.message);
    } finally {
      setLoadingSched(false);
    }
  };

  /* ================= UI ================= */
  return (
    <div className="flex flex-col gap-10 p-6 bg-gray-50 rounded-xl shadow-sm">

      {/* TRANSFER */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">Transfer Funds 💸</h2>

        <form onSubmit={handleTransfer} className="flex flex-col gap-3">
          <input className="border p-2 rounded" placeholder="To Account ID" value={toAcc} onChange={e => setToAcc(e.target.value)} required />
          <input className="border p-2 rounded" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} required />

          <select className="border p-2 rounded" value={cardNumber} onChange={e => setCardNumber(e.target.value)} required>
            <option value="">Select Card</option>
            {cards.map(card => (
              <option key={card.id} value={card.card_number}>
                {card.card_type.toUpperCase()} •••• {card.card_number.slice(-4)}
              </option>
            ))}
          </select>

          <input className="border p-2 rounded" placeholder="CVV" value={cvv} onChange={e => setCvv(e.target.value)} maxLength={3} required />
          <input className="border p-2 rounded" type="password" placeholder="PIN" value={pin} onChange={e => setPin(e.target.value)} maxLength={4} required />
          <input className="border p-2 rounded" placeholder="Note (optional)" value={note} onChange={e => setNote(e.target.value)} />

          <button className="bg-indigo-600 text-white px-4 py-2 rounded">
            {loadingTransfer ? "Processing..." : "Transfer"}
          </button>
        </form>

        {transferMsg && <div className="text-green-600 mt-3">{transferMsg}</div>}
        {transferError && <div className="text-red-600 mt-3">❌ {transferError}</div>}
      </div>

      {/* HISTORY */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">Transaction History 📜</h2>

        <form onSubmit={fetchHistory} className="flex gap-3">
          <input className="border p-2 rounded flex-1" placeholder="Account ID" value={historyInputAccountId} onChange={e => setHistoryInputAccountId(e.target.value)} required />
          <button className="bg-indigo-600 text-white px-4 py-2 rounded">
            {loadingHistory ? "Fetching..." : "Fetch"}
          </button>
        </form>

        {historyError && <div className="text-red-600 mt-3">❌ {historyError}</div>}

        {history.map(tx => {
          const isSent = Number(tx.from_account) === Number(activeHistoryAccountId);
          return (
            <div key={tx.id} className={`border p-3 rounded mt-3 flex justify-between ${isSent ? "bg-red-50" : "bg-green-50"}`}>
              <div>
                <div className="font-semibold">{isSent ? "Sent" : "Received"} • ₹{tx.amount}</div>
                <div className="text-xs text-gray-600">Tx ID: {tx.id} • {tx.status}</div>
              </div>
              <div className={`font-bold ${isSent ? "text-red-600" : "text-green-600"}`}>
                {isSent ? "−" : "+"}₹{tx.amount}
              </div>
            </div>
          );
        })}
      </div>

      {/* SCHEDULE */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">Schedule Transfer ⏳</h2>

        <form onSubmit={handleSchedule} className="flex flex-col gap-3">
          <input className="border p-2 rounded" placeholder="To Account" value={schedTo} onChange={e => setSchedTo(e.target.value)} required />
          <input className="border p-2 rounded" placeholder="Amount" value={schedAmount} onChange={e => setSchedAmount(e.target.value)} required />
          <input className="border p-2 rounded" type="datetime-local" value={schedDate} onChange={e => setSchedDate(e.target.value)} required />

          <button className="bg-indigo-600 text-white px-4 py-2 rounded">
            {loadingSched ? "Scheduling..." : "Schedule"}
          </button>
        </form>

        {schedMsg && <div className="text-green-600 mt-3">{schedMsg}</div>}
        {schedError && <div className="text-red-600 mt-3">❌ {schedError}</div>}
      </div>

      {/* UPCOMING */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-4">Upcoming Transfers 📅</h2>

        {scheduledError && <div className="text-red-600">{scheduledError}</div>}

        {scheduled.length === 0 ? (
          <p className="text-gray-500">No scheduled transfers</p>
        ) : (
          scheduled.map(t => (
            <div key={t.id} className="border p-3 rounded mb-2 text-sm">
              From {t.from_account} → {t.to_account} | ₹{t.amount} | {t.schedule_date}
            </div>
          ))
        )}
      </div>

    </div>
  );
};

export default Transactions;
