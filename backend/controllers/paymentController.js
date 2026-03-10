const pool = require('../config/db');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.createCheckoutSession = async (req, res) => {
    try {
        const { courseId } = req.body;
        const userId = req.user.id;

        const [courses] = await pool.query('SELECT * FROM Courses WHERE id = ?', [courseId]);
        if (courses.length === 0) return res.status(404).json({ message: 'Course not found' });
        const course = courses[0];

        // Create Payment Intent or Checkout Session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: course.title,
                        },
                        unit_amount: Math.round(course.price * 100), // Stripe expects cents
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${process.env.FRONTEND_URL}/payments/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.FRONTEND_URL}/course/${courseId}`,
            metadata: {
                userId: userId.toString(),
                courseId: courseId.toString(),
            },
        });

        // Save pending payment record
        await pool.query(
            'INSERT INTO Payments (user_id, course_id, stripe_payment_id, amount, payment_status) VALUES (?, ?, ?, ?, ?)',
            [userId, courseId, session.id, course.price, 'Pending']
        );

        res.json({ id: session.id, url: session.url });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error creating checkout session' });
    }
};

exports.webhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        console.error(`Webhook signature verification failed.`, err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the checkout.session.completed event
    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        const userId = session.metadata.userId;
        const courseId = session.metadata.courseId;

        try {
            // Update Payment status
            await pool.query(
                'UPDATE Payments SET payment_status = ? WHERE stripe_payment_id = ?',
                ['Completed', session.id]
            );

            // Update Enrollment status to Completed
            await pool.query(
                'UPDATE Enrollments SET payment_status = ? WHERE user_id = ? AND course_id = ?',
                ['Completed', userId, courseId]
            );
        } catch (err) {
            console.error('Error updating DB after stripe webhook', err);
        }
    }

    res.send();
};
