// const express = require('express');
// const router = express.Router();
// const transactionController = require('../controllers/transactionController');
// const { authenticate } = require("../middleware/auth"); // ✅ FIXED

// /**
//  * @swagger
//  * tags:
//  *   name: Transactions
//  *   description: API endpoints for managing transactions
//  */

// /**
//  * @swagger
//  * /transactions/transfer:
//  *   post:
//  *     summary: Transfer funds between accounts
//  *     tags: [Transactions]
//  *     security:
//  *       - bearerAuth: []
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             required:
//  *               - from_account_id
//  *               - to_account_id
//  *               - amount
//  *               - card_id
//  *             properties:
//  *               from_account_id:
//  *                 type: integer
//  *                 example: 1
//  *               to_account_id:
//  *                 type: integer
//  *                 example: 2
//  *               amount:
//  *                 type: number
//  *                 example: 500
//  *               note:
//  *                 type: string
//  *                 example: "Payment for groceries"
//  *               card_id:
//  *                 type: integer
//  *                 example: 10
//  *               category_id:
//  *                 type: integer
//  *                 example: 3
//  *               status:
//  *                 type: string
//  *                 example: success
//  *     responses:
//  *       200:
//  *         description: Transfer successful
//  *       400:
//  *         description: Invalid transfer input
//  *       500:
//  *         description: Transfer failed
//  */
// router.post('/transfer', authenticate, transactionController.transferFunds);

// /**
//  * @swagger
//  * /transactions/{accountId}/history:
//  *   get:
//  *     summary: Get transaction history for an account
//  *     tags: [Transactions]
//  *     security:
//  *       - bearerAuth: []
//  *     parameters:
//  *       - in: path
//  *         name: accountId
//  *         required: true
//  *         schema:
//  *           type: integer
//  *         description: Account ID
//  *     responses:
//  *       200:
//  *         description: Transaction history fetched successfully
//  *       403:
//  *         description: Unauthorized access
//  *       500:
//  *         description: Error fetching transaction history
//  */
// router.get(
//   "/history/:id",
//   authenticate,
//   transactionController.getTransactionHistory
// );

// /**
//  * @swagger
//  * /transactions/schedule:
//  *   post:
//  *     summary: Schedule a future transfer
//  *     tags: [Transactions]
//  *     security:
//  *       - bearerAuth: []
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             required:
//  *               - from_account
//  *               - to_account
//  *               - amount
//  *               - schedule_date
//  *             properties:
//  *               from_account:
//  *                 type: integer
//  *                 example: 1
//  *               to_account:
//  *                 type: integer
//  *                 example: 2
//  *               amount:
//  *                 type: number
//  *                 example: 1000
//  *               schedule_date:
//  *                 type: string
//  *                 format: date-time
//  *                 example: "2025-10-20T10:00:00Z"
//  *               recurrence:
//  *                 type: string
//  *                 example: "daily"
//  *     responses:
//  *       201:
//  *         description: Transfer scheduled successfully
//  *       400:
//  *         description: Missing or invalid required fields
//  *       500:
//  *         description: Internal Server Error
//  */
// router.post('/schedule', authenticate, transactionController.scheduleTransfer);

// /**
//  * @swagger
//  * /transactions/scheduled:
//  *   get:
//  *     summary: Get all upcoming scheduled transfers
//  *     tags: [Transactions]
//  *     security:
//  *       - bearerAuth: []
//  *     responses:
//  *       200:
//  *         description: List of upcoming scheduled transfers
//  *       500:
//  *         description: Internal Server Error
//  */
// router.get('/scheduled', authenticate, transactionController.getScheduledTransfers);

// module.exports = router;



const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const authenticate = require("../middleware/auth");


router.post('/transfer', authenticate, transactionController.transferFunds);
router.get('/history/:id', authenticate, transactionController.getTransactionHistory);
router.post('/schedule', authenticate, transactionController.scheduleTransfer);
router.get('/scheduled', authenticate, transactionController.getScheduledTransfers);

module.exports = router;
