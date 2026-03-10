const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollmentController');
const authMiddleware = require('../middleware/auth');

// All enrollment actions require a logged-in user
router.use(authMiddleware());

router.post('/', enrollmentController.enroll);
router.delete('/:courseId', enrollmentController.dropCourse);
router.get('/my-courses', enrollmentController.getMyCourses);

module.exports = router;
