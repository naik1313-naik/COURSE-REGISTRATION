const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const authMiddleware = require('../middleware/auth');

// Webhook needs to be called by Stripe without Auth
// Note: webhook should get raw body, setup in server.js
router.post('/webhook', paymentController.webhook);

// Protected routes
router.post('/create-checkout-session', authMiddleware(), paymentController.createCheckoutSession);

module.exports = router;
