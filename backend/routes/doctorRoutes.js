
const express = require("express");
const router = express.Router();

const {
    getAllDoctors,
    getDoctorById,
    addDoctor,
    updateDoctor,
    deleteDoctor
} = require("../controllers/doctorController");

const {
    verifyToken,
    verifyAdmin
} = require("../middleware/authMiddleware");

// Public routes
router.get("/", getAllDoctors);
router.get("/:id", getDoctorById);

// Admin-only routes
router.post("/", verifyToken, verifyAdmin, addDoctor);
router.put("/:id", verifyToken, verifyAdmin, updateDoctor);
router.delete("/:id", verifyToken, verifyAdmin, deleteDoctor);

module.exports = router;
