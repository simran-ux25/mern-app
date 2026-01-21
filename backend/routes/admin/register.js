const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
const db = require('../../db'); // adjust path if needed
const jwt = require('jsonwebtoken'); // if you're using JWT
require('dotenv').config();

router.post('/', async (req, res) => {
  const { name, email, password, verifypassword } = req.body;

  try {
    // Verify password from .env
    if (verifypassword !== process.env.VERIFICATION_PASSWORD) {
      return res.status(403).json({ error: 'Invalid verification password' });
    }

    // Check if admin already exists
    const [admins] = await db.query('SELECT * FROM admins');
    if (admins.length > 0) {
      return res.status(400).json({ error: 'Admin already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = 'INSERT INTO admins (name, email, password) VALUES (?, ?, ?)';
    const [result] = await db.query(sql, [name, email, hashedPassword]);

    res.status(201).json({ message: 'Admin registered successfully', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Server error' });
  }
});







module.exports = router;

