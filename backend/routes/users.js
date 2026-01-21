const express = require('express');
const router = express.Router();
const authenticate = require("../middleware/auth");
const usersController = require('../controllers/usersController');

// 📌 Register user
router.post('/', usersController.createUser);

/**
 * @openapi
 * /users:
 *   post:
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Simran Gavade
 *               email:
 *                 type: string
 *                 example: simran@example.com
 *               password:
 *                 type: string
 *                 example: mySecurePassword123
 *     responses:
 *       201:
 *         description: User registered successfully
 *       500:
 *         description: Internal server error
 */

// 📌 Get user by ID
router.get('/:id', authenticate, usersController.getUserById);

/**
 * @openapi
 * /users/{id}:
 *   get:
 *     summary: Get user details by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the user to retrieve
 *     responses:
 *       200:
 *         description: User data retrieved successfully
 *       403:
 *         description: Unauthorized access (token user doesn't match ID)
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */

module.exports = router;
