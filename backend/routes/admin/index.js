const express = require('express');
const router = express.Router();

const registerRoute = require('./register');
const loginRoute = require('./login');

router.use('/register', registerRoute); // /admin/register
router.use('/login', loginRoute);       // /admin/login

module.exports = router;

