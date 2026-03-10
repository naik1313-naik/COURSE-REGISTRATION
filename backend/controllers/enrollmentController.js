const pool = require('../config/db');

exports.enroll = async (req, res) => {
    try {
        const { courseId } = req.body;
        const userId = req.user.id;

        if (!courseId) return res.status(400).json({ message: 'Course ID is required' });

        // Check course existence
        const [courses] = await pool.query('SELECT * FROM Courses WHERE id = ?', [courseId]);
        if (courses.length === 0) return res.status(404).json({ message: 'Course not found' });

        // Check capacity
        const course = courses[0];
        const [enrolledCounts] = await pool.query('SELECT COUNT(*) as count FROM Enrollments WHERE course_id = ?', [courseId]);
        if (enrolledCounts[0].count >= course.capacity) {
            return res.status(400).json({ message: 'Course is full' });
        }

        // Try to enroll
        try {
            await pool.query(
                'INSERT INTO Enrollments (user_id, course_id, payment_status) VALUES (?, ?, ?)',
                [userId, courseId, course.price > 0 ? 'Pending' : 'Completed']
            );
            res.status(201).json({
                message: 'Successfully enrolled',
                paymentRequired: course.price > 0
            });
        } catch (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: 'Already enrolled in this course' });
            }
            throw err;
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.dropCourse = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user.id;

        const [result] = await pool.query('DELETE FROM Enrollments WHERE user_id = ? AND course_id = ?', [userId, courseId]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Enrollment not found' });
        }

        res.json({ message: 'Course dropped successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getMyCourses = async (req, res) => {
    try {
        const userId = req.user.id;

        // Join Courses with Enrollments
        const [rows] = await pool.query(`
      SELECT c.*, e.payment_status, e.enrollment_date 
      FROM Courses c 
      JOIN Enrollments e ON c.id = e.course_id 
      WHERE e.user_id = ?
      ORDER BY e.enrollment_date DESC
    `, [userId]);

        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};
