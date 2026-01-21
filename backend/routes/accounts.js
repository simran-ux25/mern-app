const express = require("express");
const router = express.Router();
const authenticate = require("../middleware/auth");

const accountsController = require("../controllers/accountsController");

/**
 * @swagger
 * tags:
 *   name: Accounts
 *   description: API endpoints for managing user bank accounts
 */

/**
 * @swagger
 * /accounts:
 *   post:
 *     summary: Create a new account for the logged-in user
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - balance
 *             properties:
 *               balance:
 *                 type: number
 *                 example: 1000
 *     responses:
 *       201:
 *         description: Account successfully created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 account_id:
 *                   type: integer
 *                   example: 1
 *                 user_id:
 *                   type: integer
 *                   example: 123
 *                 balance:
 *                   type: number
 *                   example: 1000
 *       400:
 *         description: Invalid balance
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post("/", authenticate, accountsController.createAccount);

/**
 * @swagger
 * /accounts/me:
 *   get:
 *     summary: Get all accounts of the logged-in user
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of accounts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accounts:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       account_id:
 *                         type: integer
 *                         example: 1
 *                       balance:
 *                         type: number
 *                         example: 1000
 *       401:
 *         description: Unauthorized
 */
router.get("/me", authenticate, accountsController.getMyAccounts);

/**
 * @swagger
 * /accounts/{id}:
 *   get:
 *     summary: Get account details by account ID
 *     tags: [Accounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Account ID
 *     responses:
 *       200:
 *         description: Account retrieved successfully
 *       403:
 *         description: Unauthorized access
 *       404:
 *         description: Account not found
 *       500:
 *         description: Server error
 */router.get("/:id", authenticate, accountsController.getAccountById);
module.exports = router;
