//routes/auth.js
const express = require('express');
const bcrypt = require('bcrypt');
require('dotenv').config();
const jwt = require('jsonwebtoken');
const db = require('../db');
const router = express.Router();


// ===== Register Route =====
router.post('/register', async (req, res) => {
  try {
    let { name, email, password, initialBalance } = req.body;

    // 1️⃣ Basic Field Validation
    if (!name || !email || !password || initialBalance == null) {
      return res.status(400).json({
        success: false,
        message: "Name, email, password and initial balance are required",
      });
    }

    // Trim inputs
    name = name.trim();
    email = email.trim().toLowerCase();

    // 2️⃣ Name Validation: letters, spaces, hyphens, apostrophes, accents
    const nameRegex = /^[A-Za-z\u00C0-\u017F' -]{2,50}$/;
    if (!nameRegex.test(name)) {
      return res.status(400).json({
        success: false,
        message:
          "Name should only contain letters, spaces, hyphens, or apostrophes (2-50 chars)",
      });
    }

    // 3️⃣ Email Validation (Gmail/Yahoo/Outlook/Hotmail only)
    const emailRegex =
      /^[^\s@]+@(gmail\.com|yahoo\.com|outlook\.com|hotmail\.com)$/i;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Email must be from Gmail, Yahoo, Outlook, or Hotmail",
      });
    }

    // 4️⃣ Password Validation
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character",
      });
    }

    // 5️⃣ Balance Validation
    const balanceNumber = Number(initialBalance);
    if (Number.isNaN(balanceNumber) || balanceNumber < 0) {
      return res.status(400).json({
        success: false,
        message: "Initial balance must be a non-negative number",
      });
    }

    // 6️⃣ Check if Email Already Exists
    const [existingUser] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );
    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    // 7️⃣ Hash Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 8️⃣ Insert New User
    const [userResult] = await db.query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashedPassword]
    );

    const userId = userResult.insertId;

    // 9️⃣ Create Account for this user (matches your accounts table)
    const [accountResult] = await db.query(
      "INSERT INTO accounts (user_id, balance) VALUES (?, ?)",
      [userId, balanceNumber]
    );

    const accountId = accountResult.insertId;

    // 🔟 Success Response (no JWT, no cookie)
    res.status(201).json({
      success: true,
      message: `Signup complete 🎉 Your account ID is ${accountId}`,
      user: {
        id: userId,
        name,
        email,
      },
      account: {
        account_id: accountId,
        balance: balanceNumber,
      },
    });
  } catch (error) {
    console.error("❌ Register error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

/**
 * @openapi
 * /register:
 *   post:
 *     summary: User registration
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: sim@gmail.com
 *               p rd:
 *                 type: string
 *                 example: SVGAE
 *     responses:
 *       201:
 *         description: User registered
 *       400:
 *         description: Missing fields
 *       409:
 *         description: Email already in use
 *       500:
 *         description: Server error
 */

/**
 * @openapi
 * /login:
 *   post:
 *     summary: User login
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - accountId
 *             properties:
 *               email:
 *                 type: string
 *                 example: sim@gmail.com
 *               password:
 *                 type: string
 *                 example: SVGAE
 *               accountId:
 *                 type: integer
 *                 example: 20
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Missing credentials
 *       401:
 *         description: Invalid credentials
 *       403:
 *         description: Unauthorized account
 *       500:
 *         description: Server error
 */

                             

// Login Route
// Login Route
router.post('/login', async (req, res) => {
  const { email, password, account_id } = req.body;

  if (!email || !password || !account_id) {
    return res.status(400).json({
      error: 'Email, password, and account_id are required',
    });
  }

  try {
    // 1️⃣ Fetch user by email
    const [users] = await db.query(
      'SELECT id, password FROM users WHERE email = ?',
      [email.toLowerCase().trim()]
    );

    if (!users.length) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = users[0];

    // 2️⃣ Verify password
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // 3️⃣ VERIFY ACCOUNT OWNERSHIP (CRITICAL)
    const [accounts] = await db.query(
      'SELECT account_id FROM accounts WHERE account_id = ? AND user_id = ?',
      [account_id, user.id]
    );

    if (!accounts.length) {
      return res.status(403).json({
        error: 'Account does not belong to this user',
      });
    }

    // 4️⃣ JWT WITH SELECTED ACCOUNT
    const token = jwt.sign(
      {
        user_id: user.id,
        account_id: account_id,
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // 5️⃣ Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000,
    });

    // 6️⃣ Success
    res.json({
      message: 'Login successful',
      account_id: account_id,
    });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
