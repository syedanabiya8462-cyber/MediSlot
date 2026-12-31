
const db = require("../config/db");

// Get all appointments for admin
const getAllAppointments = async (req, res) => {
    try {
        const [appointments] = await db.promise().query(
            `SELECT
                a.id,
                a.user_id,
                a.doctor_id,
                a.appointment_date,
                a.appointment_time,
                a.reason,
                a.status,
                a.created_at,
                u.name AS patient_name,
                u.email AS patient_email,
                d.name AS doctor_name,
                d.specialization,
                d.consultation_fee
            FROM appointments a
            JOIN users u ON a.user_id = u.id
            JOIN doctors d ON a.doctor_id = d.id
            ORDER BY a.created_at DESC`
        );

        res.status(200).json({
            appointments
        });

    } catch (error) {
        console.error("Admin fetching appointments error:", error);

        res.status(500).json({
            message: "Failed to fetch appointments"
        });
    }
};


// Update appointment status
const updateAppointmentStatus = async (req, res) => {
    try {
        const appointmentId = req.params.id;
        const { status } = req.body;

        const allowedStatuses = [
            "confirmed",
            "cancelled",
            "completed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid appointment status."
            });
        }

        // Check whether appointment exists
        const [appointments] = await db.promise().query(
            "SELECT id FROM appointments WHERE id = ?",
            [appointmentId]
        );

        if (appointments.length === 0) {
            return res.status(404).json({
                message: "Appointment not found."
            });
        }

        // Update status
        await db.promise().query(
            "UPDATE appointments SET status = ? WHERE id = ?",
            [status, appointmentId]
        );

        res.status(200).json({
            message: `Appointment ${status} successfully.`,
            status
        });

    } catch (error) {
        console.error("Admin updating appointment error:", error);

        res.status(500).json({
            message: "Failed to update appointment status."
        });
    }
};


module.exports = {
    getAllAppointments,
    updateAppointmentStatus
};
