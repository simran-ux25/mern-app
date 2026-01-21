// controllers/cardController.js
const db = require('../db');
const bcrypt = require('bcrypt');
const {
  generateCardNumber,
  generateCVV,
  generateExpiryDate
} = require('../routes/utils/cardUtils');

/**
 * ISSUE CARD
 */
exports.issueCard = async (req, res) => {
  const user_id = req.user.user_id;
  const { account_id, card_type } = req.body;

  if (!account_id || !card_type) {
    return res.status(400).json({ message: "Account ID and card type are required." });
  }

  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    // Validate ownership
    const [accounts] = await conn.query(
      "SELECT * FROM accounts WHERE account_id = ? AND user_id = ?",
      [account_id, user_id]
    );

    if (accounts.length === 0) {
      await conn.rollback();
      return res.status(403).json({ message: "Unauthorized: You don't own this account." });
    }

    // Prevent duplicate active card
    const [existingCards] = await conn.query(
      "SELECT * FROM cards WHERE account_id = ? AND card_type = ? AND status = 'active'",
      [account_id, card_type]
    );

    if (existingCards.length > 0) {
      await conn.rollback();
      return res.status(409).json({
        message: `You already have an active ${card_type} card for this account.`,
      });
    }

    // Generate card details
    const card_number = generateCardNumber();
    const cvv = generateCVV();
    const expiry_date = generateExpiryDate();

    const [result] = await conn.query(
      `INSERT INTO cards 
       (user_id, account_id, card_number, card_type, expiry_date, cvv, status)
       VALUES (?, ?, ?, ?, ?, ?, 'active')`,
      [user_id, account_id, card_number, card_type, expiry_date, cvv]
    );

    await conn.commit();

    res.status(201).json({
      success: true,
      message: "Card issued successfully ✅",
      data: {
        card_id: result.insertId,
        card_number,
        cvv,
        expiry_date,
        status: "active",
        card_type,
      },
    });
  } catch (err) {
    await conn.rollback();
    console.error("💥 Card Issue Error:", err);
    res.status(500).json({
      success: false,
      message: "Something went wrong while issuing the card.",
    });
  } finally {
    conn.release();
  }
};

/**
 * SET PIN
 */
exports.setPin = async (req, res) => {
  const { cardId } = req.params;
  const { pin } = req.body;
  const userId = req.user.user_id;

  if (!pin || pin.length !== 4 || isNaN(pin)) {
    return res.status(400).json({ error: "PIN must be a 4-digit number" });
  }

  try {
    const [card] = await db.query(
      "SELECT * FROM cards WHERE id = ? AND user_id = ?",
      [cardId, userId]
    );

    if (card.length === 0) {
      return res.status(404).json({ error: "Card not found or unauthorized" });
    }

    if (card[0].status === 'deactive') {
      return res.status(403).json({ error: "Card is deactivated" });
    }

    const hashedPin = await bcrypt.hash(pin, 10);

    await db.query(
      "UPDATE cards SET pin_hash = ? WHERE id = ?",
      [hashedPin, cardId]
    );

    res.json({ message: "Card PIN set successfully" });
  } catch (err) {
    console.error("Error setting PIN:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * BLOCK CARD (DEACTIVATE)
 */
exports.blockCard = async (req, res) => {
  const { cardId } = req.params;
  const userId = req.user.user_id;

  try {
    const [cards] = await db.query(
      "SELECT * FROM cards WHERE id = ?",
      [cardId]
    );

    if (cards.length === 0) {
      return res.status(404).json({ error: "Card not found" });
    }

    if (cards[0].user_id !== userId) {
      return res.status(403).json({ error: "Unauthorized to block this card" });
    }

    await db.query(
      "UPDATE cards SET status = 'deactive' WHERE id = ?",
      [cardId]
    );

    res.json({ message: "Card deactivated successfully" });
  } catch (err) {
    console.error("Error blocking card:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * FREEZE CARD
 */
exports.freezeCard = async (req, res) => {
  const { cardId } = req.params;
  const userId = req.user.user_id;

  try {
    const [cards] = await db.query(
      "SELECT * FROM cards WHERE id = ?",
      [cardId]
    );

    if (cards.length === 0) {
      return res.status(404).json({ error: "Card not found" });
    }

    const card = cards[0];

    if (card.user_id !== userId) {
      return res.status(403).json({ error: "Unauthorized to freeze this card" });
    }

    if (card.status === 'deactive') {
      return res.status(403).json({ error: "Cannot freeze a deactivated card" });
    }

    if (card.status === 'frozen') {
      return res.status(400).json({ error: "Card is already frozen" });
    }

    await db.query(
      "UPDATE cards SET status = 'frozen' WHERE id = ?",
      [cardId]
    );

    res.json({ message: "Card frozen successfully" });
  } catch (err) {
    console.error("Error freezing card:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * UNFREEZE CARD
 */
exports.unfreezeCard = async (req, res) => {
  const { cardId } = req.params;
  const userId = req.user.user_id;

  try {
    const [cards] = await db.query(
      "SELECT * FROM cards WHERE id = ?",
      [cardId]
    );

    if (cards.length === 0) {
      return res.status(404).json({ error: "Card not found" });
    }

    const card = cards[0];

    if (card.user_id !== userId) {
      return res.status(403).json({ error: "Unauthorized to unfreeze this card" });
    }

    if (card.status !== 'frozen') {
      return res.status(400).json({ error: "Card is not frozen" });
    }

    await db.query(
      "UPDATE cards SET status = 'active' WHERE id = ?",
      [cardId]
    );

    res.json({ message: "Card unfrozen successfully" });
  } catch (err) {
    console.error("Error unfreezing card:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * GET CARDS (USER ONLY)
 */
exports.getCards = async (req, res) => {
  const userId = req.user.user_id;

  try {
    const [cards] = await db.query(
      "SELECT * FROM cards WHERE user_id = ?",
      [userId]
    );

    res.json({ success: true, data: cards });
  } catch (err) {
    console.error("Error fetching cards:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};
