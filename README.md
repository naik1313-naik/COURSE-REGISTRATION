# NexGen Learning - Online Course Registration System

This is a complete, production-ready full-stack application built using React (Vite), Node.js (Express), and MySQL, all orchestrated through Docker Compose.

## 🚀 Features

- **Students**: Register, browse dynamic marketplace, view courses, enroll seamlessly.
- **Instructors/Admins**: Rich analytics dashboard, course management CRUD module.
- **Payments**: Full Stripe Checkout integration for purchasing premium courses.
- **AI Recommendation**: Matching algorithm integrated into the student dashboard.
- **Premium UI**: Tailwind CSS glassmorphism aesthetics, responsive layouts, and smooth animations.

---

## 🛠 Prerequisites

Make sure you have the following installed on your machine:
- [Node.js](https://nodejs.org/en/)
- [MySQL](https://dev.mysql.com/downloads/installer/)

---

## 🏃‍♂️ Step-by-Step Instructions to Run Locally

### 1. Configure Environment Variables
Copy the `.env.example` file to `.env` in the `backend` and root directory. You will need to build the `backend/.env` like so:
```bash
# Database Configuration
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=online_courses
PORT=5001
```

### 2. Setup the MySQL Database
Run the schema file to create your tables and your default admin user.
```bash
mysql -u root -p < database/schema.sql
```

### 3. Start the Backend
Navigate into the backend directory, install packages, and start the development server.
```bash
cd backend
npm install
npm run dev
```

### 4. Start the Frontend
In a new terminal, navigate into the frontend directory, install packages, and start the Vite React server.
```bash
cd frontend
npm install
npm run dev
```

### 5. Access the Application
- **Frontend (React)**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5001](http://localhost:5001)

### 6. Admin Bootstrap
The SQL schema automatically seeds a default Admin account so you can log in immediately and create courses.
- **Email**: `admin@example.com`
- **Password**: `admin123`

---

## 💳 Stripe Payment Setup (Optional for fully testing payments)

If you wish to test fake payments:
1. Go to the [Stripe Dashboard](https://dashboard.stripe.com/test/dashboard).
2. Grab your `sk_test_...` key and put it in `.env`.
3. Set up a Webhook endpoint pointing to `http://<your-ngrok-or-local-ip>:5000/api/webhook`.
4. Select the event `checkout.session.completed` for the webhook.
5. Grab the Webhook Signing Secret (`whsec_...`) and place it in your `.env`.

When logged in as a student, trying to buy a non-free course will redirect you to the Stripe test card page!

---

Enjoy your new scalable Online Course Registration system!
