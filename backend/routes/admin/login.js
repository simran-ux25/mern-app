const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
const db = require('../../db'); // adjust path if needed
const jwt = require('jsonwebtoken'); // if you're using JWT
require('dotenv').config();

router.post('/', async (req, res) => {
  const { email, password } = req.body;

  try {
    const [admins] = await db.query('SELECT * FROM admins WHERE email = ?', [email]);

    if (admins.length === 0) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    const admin = admins[0];
    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Optional: Generate JWT token for admin login
    const token = jwt.sign(
  { id: admin.id, email: admin.email, isAdmin: true },
  process.env.JWT_SECRET,
  { expiresIn: '1h' }
);


    res.status(200).json({
      message: 'Admin login successful',
      token,
      admin: { id: admin.id, name: admin.name, email: admin.email },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
