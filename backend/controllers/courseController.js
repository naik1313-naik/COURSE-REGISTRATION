const pool = require('../config/db');

exports.getAllCourses = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM Courses ORDER BY created_at DESC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getCourseById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM Courses WHERE id = ?', [id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Course not found' });
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.createCourse = async (req, res) => {
    try {
        const { title, description, instructor, price, capacity, category } = req.body;

        if (!title || !instructor) {
            return res.status(400).json({ message: 'Title and Instructor are required' });
        }

        const [result] = await pool.query(
            'INSERT INTO Courses (title, description, instructor, price, capacity, category) VALUES (?, ?, ?, ?, ?, ?)',
            [title, description, instructor, price || 0, capacity || 50, category]
        );

        res.status(201).json({ message: 'Course created successfully', courseId: result.insertId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.updateCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, instructor, price, capacity, category } = req.body;

        const [result] = await pool.query(
            'UPDATE Courses SET title=?, description=?, instructor=?, price=?, capacity=?, category=? WHERE id=?',
            [title, description, instructor, price, capacity, category, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Course not found' });
        }

        res.json({ message: 'Course updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.deleteCourse = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM Courses WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Course not found' });
        }

        res.json({ message: 'Course deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error' });
    }
};
