const db = require("../db");
const bcrypt = require("bcrypt");

/**
 * TRANSFER FUNDS
 * ✅ from_account_id comes ONLY from JWT (active account)
 */
exports.transferFunds = async (req, res) => {
  const { to_account_id, amount, card_number, cvv, pin, note = "" } = req.body;
  const userId = req.user.user_id;
  const from_account_id = req.user.account_id; // 🔥 FIX

  if (!from_account_id) {
    return res.status(400).json({
      message: "No active account selected",
    });
  }

  if (!to_account_id || !amount || !card_number || !cvv || !pin || amount <= 0) {
    return res.status(400).json({
      message: "All fields are required and amount must be > 0",
    });
  }

  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    // 1️⃣ Lock both accounts
    const [accounts] = await conn.query(
      `SELECT account_id, user_id, balance
       FROM accounts
       WHERE account_id IN (?, ?)
       FOR UPDATE`,
      [from_account_id, to_account_id]
    );

    if (accounts.length !== 2) {
      throw new Error("Sender or recipient account not found");
    }

    const fromAcc = accounts.find(a => a.account_id === from_account_id);
    const toAcc = accounts.find(a => a.account_id === to_account_id);

    if (!fromAcc || fromAcc.user_id !== userId) {
      throw new Error("Unauthorized account");
    }

    // 2️⃣ Verify card ownership
    const [cards] = await conn.query(
      `SELECT *
       FROM cards
       WHERE card_number = ?
         AND cvv = ?
         AND account_id = ?
         AND user_id = ?
       FOR UPDATE`,
      [card_number, cvv, from_account_id, userId]
    );

    if (!cards.length) {
      throw new Error("Invalid card or not linked to this account");
    }

    const card = cards[0];
    if (card.status !== "active") {
      throw new Error("Card is not active");
    }

    // 3️⃣ Verify PIN
    const pinMatch = await bcrypt.compare(pin, card.pin_hash);
    if (!pinMatch) {
      throw new Error("Incorrect PIN");
    }

    // 4️⃣ Check balance
    if (fromAcc.balance < amount) {
      throw new Error("Insufficient balance");
    }

    // 5️⃣ Perform transfer
    await conn.query(
      "UPDATE accounts SET balance = balance - ? WHERE account_id = ?",
      [amount, from_account_id]
    );

    await conn.query(
      "UPDATE accounts SET balance = balance + ? WHERE account_id = ?",
      [amount, to_account_id]
    );

    // 6️⃣ Record transaction
    const [result] = await conn.query(
      `INSERT INTO transactions
       (from_account, to_account, amount, type, _description, card_id, status)
       VALUES (?, ?, ?, 'transfer', ?, ?, 'success')`,
      [from_account_id, to_account_id, amount, note, card.id]
    );

    await conn.commit();

    res.json({
      message: "Transfer successful",
      data: {
        transaction_id: result.insertId,
        from_account_id,
        to_account_id,
        amount,
        status: "success",
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    await conn.rollback();
    console.error("🔴 Transfer Error:", err);
    res.status(400).json({ message: err.message });
  } finally {
    conn.release();
  }
};

/**
 * TRANSACTION HISTORY
 * (mostly unchanged — already good)
 */
exports.getTransactionHistory = async (req, res) => {
  const id = req.user.account_id; // ✅ USE JWT ACCOUNT
  const { type } = req.query;

  if (!id || !["account", "transaction"].includes(type)) {
    return res.status(400).json({ message: "Invalid or missing id/type" });
  }

  try {
    // 🔹 Transaction by ID (unchanged)
    if (type === "transaction") {
      const [rows] = await db.query(
        `SELECT id, amount, status, timestamp, from_account, to_account
         FROM transactions
         WHERE id = ?`,
        [id]
      );

      if (!rows.length) {
        return res.status(404).json({ message: "Transaction not found" });
      }

      return res.json({ data: rows[0] });
    }

    // 🔹 Account history (JWT-based, SAFE)
    const [rows] = await db.query(
      `SELECT id, amount, status, timestamp, from_account, to_account
       FROM transactions
       WHERE from_account = ? OR to_account = ?
       ORDER BY timestamp DESC`,
      [id, id]
    );

    res.json({
      count: rows.length,
      data: rows,
    });
  } catch (err) {
    console.error("❌ History Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};



/**
 * SCHEDULE TRANSFER
 * ✅ Ownership enforced
 */
exports.scheduleTransfer = async (req, res) => {
  const { to_account, amount, schedule_date, recurrence } = req.body;
  const from_account = req.user.account_id;
  const userId = req.user.user_id;

  if (!from_account) {
    return res.status(400).json({ message: "No active account selected" });
  }

  if (!to_account || !amount || !schedule_date || amount <= 0) {
    return res.status(400).json({ message: "Invalid input" });
  }

  // 🔒 Ownership check
  const [rows] = await db.query(
    "SELECT account_id FROM accounts WHERE account_id = ? AND user_id = ?",
    [from_account, userId]
  );

  if (!rows.length) {
    return res.status(403).json({ message: "Unauthorized account" });
  }

  const formattedDate = new Date(schedule_date)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");

  const [result] = await db.query(
    `INSERT INTO scheduled_transfers
     (from_account, to_account, amount, schedule_date, recurrence, status)
     VALUES (?, ?, ?, ?, ?, 'pending')`,
    [from_account, to_account, amount, formattedDate, recurrence || "none"]
  );

  res.status(201).json({
    message: "Transfer scheduled successfully",
    scheduled_transfer_id: result.insertId,
  });
};

/**
 * GET SCHEDULED TRANSFERS
 */

exports.getScheduledTransfers = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const [rows] = await db.query(
      `
      SELECT 
        st.id,
        st.from_account,
        st.to_account,
        st.amount,
        DATE_FORMAT(st.schedule_date, '%d %b %Y, %h:%i %p') AS schedule_date
      FROM scheduled_transfers st
      JOIN accounts a
        ON st.from_account = a.account_id
      WHERE a.user_id = ?
        AND st.status = 'pending'
        AND st.schedule_date > NOW()
      ORDER BY st.schedule_date ASC
      `,
      [userId]
    );

    return res.status(200).json({
      message: "Upcoming scheduled transfers",
      count: rows.length,
      transfers: rows,
    });
  } catch (error) {
    console.error("🔴 Error fetching scheduled transfers:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
