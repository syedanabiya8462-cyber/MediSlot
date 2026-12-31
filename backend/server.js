
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const db = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// Middleware
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:4173",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {

        // Allow requests without an Origin header
        if (!origin) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to MediSlot API");
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Doctor routes
app.use("/api/doctors", doctorRoutes);

// Appointment routes
app.use("/api/appointments", appointmentRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);

// Test database
app.get("/db-test", (req, res) => {
    db.query("SELECT 1 AS result", (err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Database connection failed",
                error: err.message
            });
        }

        res.json({
            message: "Database is working!",
            result: results[0].result
        });
    });
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
