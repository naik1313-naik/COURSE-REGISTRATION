const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware(['Admin']));

router.get('/students', adminController.getStudents);
router.get('/enrollments', adminController.getEnrollments);
router.get('/payments', adminController.getPayments);
router.get('/analytics', adminController.getAnalytics);

module.exports = router;
