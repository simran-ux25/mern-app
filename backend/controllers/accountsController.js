const db = require("../db");

/**
 * Create new account
 */
exports.createAccount = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const { balance } = req.body;

    if (balance == null) {
      return res.status(400).json({ error: "Balance is required" });
    }

    const [result] = await db.query(
      "INSERT INTO accounts (user_id, balance) VALUES (?, ?)",
      [user_id, balance]
    );

    res.status(201).json({
      account_id: result.insertId,
      user_id,
      balance,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

/**
 * Get account by ID (OWNER ONLY)
 */
exports.getAccountById = async (req, res) => {
  const accountId = parseInt(req.params.id);
  const userId = req.user.user_id;

  try {
    const [rows] = await db.query(
      "SELECT account_id, user_id, balance FROM accounts WHERE account_id = ?",
      [accountId]
    );

    if (!rows.length) {
      return res.status(404).json({ message: "Account not found" });
    }

    const account = rows[0];

    if (account.user_id !== userId) {
      return res.status(403).json({ error: "Unauthorized access" });
    }

    res.json(account);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

/**
 * Get all accounts for logged-in user
 */
exports.getMyAccounts = async (req, res) => {
  const userId = req.user.user_id;

  try {
    const [accounts] = await db.query(
      "SELECT account_id, balance FROM accounts WHERE user_id = ?",
      [userId]
    );

    res.json({ accounts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};
