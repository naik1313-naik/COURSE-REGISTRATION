const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const authMiddleware = require('../middleware/auth');

router.get('/:userId', authMiddleware(), aiController.getRecommendations);
router.get('/', authMiddleware(), aiController.getRecommendations);

module.exports = router;
