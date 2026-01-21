//cards.js
const express = require('express');
const router = express.Router();
const { issueCard, setPin, getCards, blockCard, freezeCard, unfreezeCard } = require('../controllers/cardController');
const authenticate = require("../middleware/auth");

/**
 * @swagger
 * tags:
 *   name: Cards
 *   description: API endpoints for managing bank cards
 */

/**
 * @swagger
 * /cards:
 *   post:
 *     summary: Issue a new card
 *     description: Creates a new card linked to a user's account.
 *     tags: [Cards]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - account_id
 *               - card_type
 *             properties:
 *               account_id:
 *                 type: integer
 *                 example: 101
 *               card_type:
 *                 type: string
 *                 example: debit
 *     responses:
 *       201:
 *         description: Card issued successfully
 *       400:
 *         description: Missing required fields
 *       403:
 *         description: Unauthorized account
 *       500:
 *         description: Internal Server Error
 */
router.post('/', authenticate,issueCard);

/**
 * @swagger
 * /cards/{cardId}/set-pin:
 *   post:
 *     summary: Set or update card PIN
 *     description: Allows a card owner to set or update their PIN.
 *     tags: [Cards]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: cardId
 *         required: true
 *         schema:
 *           type: integer
 *         example: 15
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - pin
 *             properties:
 *               pin:
 *                 type: string
 *                 example: "1234"
 *     responses:
 *       200:
 *         description: Card PIN set successfully
 *       400:
 *         description: Invalid or missing PIN
 *       403:
 *         description: Unauthorized or card deactivated
 *       404:
 *         description: Card not found
 *       500:
 *         description: Internal Server Error
 */
router.post('/:cardId/set-pin', authenticate,setPin);

/**
 * @swagger
 * /cards:
 *   get:
 *     summary: Get cards
 *     description: Retrieve all active cards. Users get their own cards, admins get all non-deactivated cards.
 *     tags: [Cards]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of cards
 *       500:
 *         description: Internal Server Error
 */
router.get('/', authenticate,getCards);

/**
 * @swagger
 * /cards/{cardId}/block:
 *   post:
 *     summary: Block (deactivate) a card
 *     description: Permanently deactivates a card. Users can block their own cards; admins can block any.
 *     tags: [Cards]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: cardId
 *         required: true
 *         schema:
 *           type: integer
 *         example: 15
 *     responses:
 *       200:
 *         description: Card deactivated successfully
 *       403:
 *         description: Unauthorized to block this card
 *       404:
 *         description: Card not found
 *       500:
 *         description: Internal Server Error
 */
router.post('/:cardId/block', authenticate, blockCard);

/**
 * @swagger
 * /cards/{cardId}/freeze:
 *   post:
 *     summary: Freeze a card
 *     description: Temporarily freezes a card (can be unfrozen later).
 *     tags: [Cards]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: cardId
 *         required: true
 *         schema:
 *           type: integer
 *         example: 15
 *     responses:
 *       200:
 *         description: Card frozen successfully
 *       400:
 *         description: Card is already frozen
 *       403:
 *         description: Unauthorized or card deactivated
 *       404:
 *         description: Card not found
 *       500:
 *         description: Internal Server Error
 */
router.post('/:cardId/freeze', authenticate, freezeCard);

/**
 * @swagger
 * /cards/{cardId}/unfreeze:
 *   post:
 *     summary: Unfreeze a card
 *     description: Restores a frozen card back to active status.
 *     tags: [Cards]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: cardId
 *         required: true
 *         schema:
 *           type: integer
 *         example: 15
 *     responses:
 *       200:
 *         description: Card unfrozen successfully
 *       400:
 *         description: Card is not frozen
 *       403:
 *         description: Unauthorized action
 *       404:
 *         description: Card not found
 *       500:
 *         description: Internal Server Error
 */
router.post('/:cardId/unfreeze', authenticate, unfreezeCard);

module.exports = router;
