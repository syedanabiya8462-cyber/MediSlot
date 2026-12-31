const express = require("express");
const router = express.Router();

const {
    getAllAppointments,
    updateAppointmentStatus
} = require("../controllers/adminController");

const {
    verifyToken,
    verifyAdmin
} = require("../middleware/authMiddleware");

router.get(
    "/appointments",
    verifyToken,
    verifyAdmin,
    getAllAppointments
);

router.patch(
    "/appointments/:id/status",
    verifyToken,
    verifyAdmin,
    updateAppointmentStatus
);

module.exports = router;