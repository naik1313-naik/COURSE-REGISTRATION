const pool = require('../config/db');

exports.getStudents = async (req, res) => {
    try {
        const [students] = await pool.query('SELECT id, name, email, created_at FROM Users WHERE role = "Student" ORDER BY created_at DESC');
        res.json(students);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getEnrollments = async (req, res) => {
    try {
        const [enrollments] = await pool.query(`
      SELECT e.id, e.payment_status, e.enrollment_date, u.name as student_name, c.title as course_title 
      FROM Enrollments e 
      JOIN Users u ON e.user_id = u.id 
      JOIN Courses c ON e.course_id = c.id
      ORDER BY e.enrollment_date DESC
    `);
        res.json(enrollments);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getPayments = async (req, res) => {
    try {
        const [payments] = await pool.query(`
      SELECT p.id, p.amount, p.payment_status, p.payment_date, u.name as student_name, c.title as course_title, p.stripe_payment_id
      FROM Payments p 
      JOIN Users u ON p.user_id = u.id 
      JOIN Courses c ON p.course_id = c.id
      ORDER BY p.payment_date DESC
    `);
        res.json(payments);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getAnalytics = async (req, res) => {
    try {
        const [totalStudents] = await pool.query('SELECT COUNT(*) as count FROM Users WHERE role = "Student"');
        const [totalCourses] = await pool.query('SELECT COUNT(*) as count FROM Courses');
        const [totalRevenue] = await pool.query('SELECT SUM(amount) as revenue FROM Payments WHERE payment_status = "Completed"');
        const [totalEnrollments] = await pool.query('SELECT COUNT(*) as count FROM Enrollments');

        res.json({
            totalStudents: totalStudents[0].count,
            totalCourses: totalCourses[0].count,
            totalRevenue: totalRevenue[0].revenue || 0,
            totalEnrollments: totalEnrollments[0].count
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};
