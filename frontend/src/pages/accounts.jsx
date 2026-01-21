import { useState } from "react";

const API_BASE = "/api";

const Accounts = () => {
  // Create account
  const [balance, setBalance] = useState("");
  const [createdAccount, setCreatedAccount] = useState(null);
  const [createError, setCreateError] = useState("");
  const [loadingCreate, setLoadingCreate] = useState(false);

  // Fetch single account
  const [fetchId, setFetchId] = useState("");
  const [fetchedAccount, setFetchedAccount] = useState(null);
  const [fetchError, setFetchError] = useState("");
  const [loadingFetch, setLoadingFetch] = useState(false);

  // Fetch MY accounts
  const [myAccounts, setMyAccounts] = useState([]);
  const [myAccountsError, setMyAccountsError] = useState("");
  const [loadingMyAccounts, setLoadingMyAccounts] = useState(false);

  // 🔹 Create Account
  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError("");
    setCreatedAccount(null);
    setLoadingCreate(true);

    try {
      const res = await fetch(`${API_BASE}/accounts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ balance: Number(balance) }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create account");

      setCreatedAccount(data);
      setBalance("");
    } catch (err) {
      setCreateError(err.message);
    } finally {
      setLoadingCreate(false);
    }
  };

  // 🔹 Fetch account by ID
  const handleFetch = async (e) => {
    e.preventDefault();
    setFetchError("");
    setFetchedAccount(null);
    setLoadingFetch(true);

    try {
      const res = await fetch(`${API_BASE}/accounts/${fetchId}`, {
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message);

      setFetchedAccount(data);
      setFetchId("");
    } catch (err) {
      setFetchError(err.message);
    } finally {
      setLoadingFetch(false);
    }
  };

  // 🔹 Fetch logged-in user's accounts
  const handleFetchMyAccounts = async () => {
    setMyAccountsError("");
    setMyAccounts([]);
    setLoadingMyAccounts(true);

    try {
      const res = await fetch(`${API_BASE}/accounts/me`, {
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch accounts");

      setMyAccounts(data.accounts || []);
    } catch (err) {
      setMyAccountsError(err.message);
    } finally {
      setLoadingMyAccounts(false);
    }
  };

  return (
    <div className="flex flex-col gap-10 p-6 bg-gray-50 rounded-xl shadow-sm">

      {/* Create Account */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-3">Create Account 💳</h2>

        <form onSubmit={handleCreate} className="flex flex-col gap-3">
          <input
            type="number"
            placeholder="Initial Balance"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
            className="border p-2 rounded"
            required
          />
          <button className="bg-indigo-600 text-white px-4 py-2 rounded">
            {loadingCreate ? "Creating..." : "Create Account"}
          </button>
        </form>

        {createdAccount && (
          <div className="text-green-600 mt-3">
            ✅ Account ID: {createdAccount.account_id}<br />
            Balance: ₹{createdAccount.balance}
          </div>
        )}

        {createError && <div className="text-red-600 mt-3">❌ {createError}</div>}
      </div>

      {/* Fetch Account */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-3">Get Account 🔍</h2>

        <form onSubmit={handleFetch} className="flex gap-3">
          <input
            type="number"
            placeholder="Account ID"
            value={fetchId}
            onChange={(e) => setFetchId(e.target.value)}
            className="border p-2 rounded flex-1"
            required
          />
          <button className="bg-indigo-600 text-white px-4 py-2 rounded">
            {loadingFetch ? "Fetching..." : "Fetch"}
          </button>
        </form>

        {fetchedAccount && (
          <div className="text-green-600 mt-3">
            Account {fetchedAccount.account_id}: ₹{fetchedAccount.balance}
          </div>
        )}

        {fetchError && <div className="text-red-600 mt-3">❌ {fetchError}</div>}
      </div>

      {/* My Accounts */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-xl font-semibold mb-3">My Accounts 👥</h2>

        <button
          onClick={handleFetchMyAccounts}
          className="bg-indigo-600 text-white px-4 py-2 rounded"
        >
          {loadingMyAccounts ? "Loading..." : "Load My Accounts"}
        </button>

        {myAccounts.map((acc) => (
          <div key={acc.account_id} className="mt-2 text-green-600">
            Account {acc.account_id}: ₹{acc.balance}
          </div>
        ))}

        {myAccountsError && (
          <div className="text-red-600 mt-3">❌ {myAccountsError}</div>
        )}
      </div>
    </div>
  );
};

export default Accounts;
