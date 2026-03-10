const pool = require('../config/db');

exports.getRecommendations = async (req, res) => {
    try {
        const userId = req.params.userId || req.user.id;

        // Basic ML logic: Find categories the user is enrolled in
        const [userEnrollments] = await pool.query(`
      SELECT DISTINCT c.category 
      FROM Enrollments e 
      JOIN Courses c ON e.course_id = c.id 
      WHERE e.user_id = ?
    `, [userId]);

        let recommendedCourses = [];

        if (userEnrollments.length > 0) {
            const categories = userEnrollments.map(row => row.category).filter(Boolean);

            if (categories.length > 0) {
                // Find other courses in these categories the user is NOT enrolled in
                const placeholders = categories.map(() => '?').join(',');
                const queryParams = [...categories, userId];

                const [courses] = await pool.query(`
          SELECT * FROM Courses 
          WHERE category IN (${placeholders}) 
          AND id NOT IN (SELECT course_id FROM Enrollments WHERE user_id = ?)
          LIMIT 5
        `, queryParams);

                recommendedCourses = courses;
            }
        }

        // Fallback: Return most popular courses if no targeted recommendations
        if (recommendedCourses.length === 0) {
            const [popularCourses] = await pool.query(`
        SELECT c.*, COUNT(e.id) as enroll_count
        FROM Courses c
        LEFT JOIN Enrollments e ON c.id = e.course_id
        WHERE c.id NOT IN (SELECT course_id FROM Enrollments WHERE user_id = ?)
        GROUP BY c.id
        ORDER BY enroll_count DESC
        LIMIT 5
      `, [userId]);

            recommendedCourses = popularCourses;
        }

        res.json(recommendedCourses);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};
