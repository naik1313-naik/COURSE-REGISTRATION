const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const authMiddleware = require('../middleware/auth');

// Public routes
router.get('/', courseController.getAllCourses);
router.get('/:id', courseController.getCourseById);

// Admin-only protected routes
router.post('/', authMiddleware(['Admin']), courseController.createCourse);
router.put('/:id', authMiddleware(['Admin']), courseController.updateCourse);
router.delete('/:id', authMiddleware(['Admin']), courseController.deleteCourse);

module.exports = router;
