
const express = require("express");
const router = express.Router();

const {
    bookAppointment,
    getMyAppointments,
    getBookedSlots,
    cancelAppointment
} = require("../controllers/appointmentController");

const {
    verifyToken,
    verifyPatient
} = require("../middleware/authMiddleware");

// Book appointment
router.post("/", verifyToken, verifyPatient, bookAppointment);

// Get logged-in patient's appointments
router.get("/my", verifyToken, verifyPatient, getMyAppointments);
router.get(
    "/booked-slots/:doctorId",
    verifyToken,
    verifyPatient,
    getBookedSlots
);

// Cancel appointment
router.patch("/:id/cancel", verifyToken, verifyPatient, cancelAppointment);

module.exports = router;
