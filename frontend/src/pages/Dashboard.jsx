import { useState } from "react";
import Accounts from "./accounts";
import Transactions from "./transactionpage";
import Cards from "./cardpage"; // ✅ Fixed import name

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("accounts");

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <h1 className="text-2xl font-semibold mb-4">🏦 Horizon Dashboard</h1>

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab("accounts")}
          className={`px-4 py-2 rounded ${
            activeTab === "accounts" ? "bg-indigo-600 text-white" : "bg-gray-200"
          }`}
        >
          Accounts
        </button>

        <button
          onClick={() => setActiveTab("transactions")}
          className={`px-4 py-2 rounded ${
            activeTab === "transactions" ? "bg-indigo-600 text-white" : "bg-gray-200"
          }`}
        >
          Transactions
        </button>

        <button
          onClick={() => setActiveTab("cards")}
          className={`px-4 py-2 rounded ${
            activeTab === "cards" ? "bg-indigo-600 text-white" : "bg-gray-200"
          }`}
        >
          Cards
        </button>
      </div>

      <div className="border rounded p-6 shadow bg-white">
        {activeTab === "accounts" && <Accounts />}
        {activeTab === "transactions" && <Transactions />}
        {activeTab === "cards" && <Cards />} {/* ✅ Now matches import */}
      </div>
    </div>
  );
};

export default Dashboard;
