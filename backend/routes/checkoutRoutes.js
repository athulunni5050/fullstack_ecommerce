const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { checkout } = require('../controllers/checkoutController');

/**
 * @swagger
 * tags:
 *   name: Checkout
 *   description: Order checkout and processing APIs
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     CheckoutResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           description: Success message
 *           example: "Checkout successful"
 *         orderId:
 *           type: string
 *           description: Generated order ID
 *           example: "ORD-12345678"
 *         totalAmount:
 *           type: number
 *           description: Total order amount
 *           example: 89.97
 *         itemsProcessed:
 *           type: number
 *           description: Number of items processed
 *           example: 3
 *     
 *     CheckoutError:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           description: Error message
 *           example: "Cart is empty"
 *         code:
 *           type: string
 *           description: Error code
 *           example: "CART_EMPTY"
 */

/**
 * @swagger
 * /api/checkout:
 *   post:
 *     summary: Process checkout and create order
 *     description: |
 *       Processes the user's cart for checkout. This endpoint:
 *       - Validates cart is not empty
 *       - Checks product stock availability
 *       - Deducts stock from products
 *       - Clears the user's cart
 *       - Returns order confirmation
 *     tags: [Checkout]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Checkout processed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CheckoutResponse'
 *             examples:
 *               success:
 *                 summary: Successful checkout
 *                 value:
 *                   message: "Checkout successful"
 *                   orderId: "ORD-12345678"
 *                   totalAmount: 89.97
 *                   itemsProcessed: 3
 *       400:
 *         description: Bad request - Cart is empty or insufficient stock
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CheckoutError'
 *             examples:
 *               empty_cart:
 *                 summary: Empty cart
 *                 value:
 *                   message: "Cart is empty"
 *                   code: "CART_EMPTY"
 *               insufficient_stock:
 *                 summary: Insufficient stock
 *                 value:
 *                   message: "Insufficient stock for Wireless Mouse"
 *                   code: "INSUFFICIENT_STOCK"
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Access denied. No token provided."
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
router.post('/', auth, checkout);

module.exports = router;
