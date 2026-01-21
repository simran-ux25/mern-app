import { useState } from "react";
import AccountForm from "../components/AccountForm";

const Accounts = () => {
  const [account, setAccount] = useState(null);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">💰 Accounts Module</h2>
      <AccountForm
        onCreate={(newAcc) => setAccount(newAcc)}
        onFetch={(fetchedAcc) => setAccount(fetchedAcc)}
      />

      {account ? (
        <div className="border p-4 rounded mt-4">
          <p>ID: {account.account_id}</p>
          <p>User ID: {account.user_id}</p>
          <p>Balance: ₹{account.balance}</p>
        </div>
      ) : (
        <p>No account loaded yet.</p>
      )}
    </div>
  );
};

export default Accounts;
