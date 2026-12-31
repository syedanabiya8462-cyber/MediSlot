
const db = require("../config/db");

// Book an appointment
const bookAppointment = async (req, res) => {

    try {

        // Get logged-in patient's ID from JWT
        const user_id = req.user.id;

        // Get appointment details from frontend
        const {
            doctor_id,
            appointment_date,
            appointment_time,
            reason
        } = req.body;

        // 1. Validate required fields
        if (!doctor_id || !appointment_date || !appointment_time) {
            return res.status(400).json({
                message: "Please provide doctor, date and time."
            });
        }

        if (!Number.isInteger(Number(doctor_id)) || Number(doctor_id) <= 0) {
            return res.status(400).json({
                message: "Invalid doctor ID."
            });
        }

        // 2. Validate date format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(appointment_date)) {
            return res.status(400).json({
                message: "Invalid appointment date."
            });
        }

        const date = new Date(`${appointment_date}T00:00:00`);

        if (
            Number.isNaN(date.getTime()) ||
            date.getFullYear() !== Number(appointment_date.slice(0, 4)) ||
            date.getMonth() + 1 !== Number(appointment_date.slice(5, 7)) ||
            date.getDate() !== Number(appointment_date.slice(8, 10))
        ) {
            return res.status(400).json({
                message: "Invalid appointment date."
            });
        }

        // 3. Validate time format
        if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(appointment_time)) {
            return res.status(400).json({
                message: "Invalid appointment time."
            });
        }

        // 4. Check whether doctor exists and get availability
        const [doctors] = await db.promise().query(
            `SELECT id, available_days, available_time
             FROM doctors
             WHERE id = ?`,
            [doctor_id]
        );

        if (doctors.length === 0) {
            return res.status(404).json({
                message: "Doctor not found."
            });
        }

        const doctor = doctors[0];

        // 5. Check doctor's available weekday
        const weekdays = [
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday"
        ];

        const selectedDay = weekdays[date.getDay()];

        const availableDays = (doctor.available_days || "")
            .split(",")
            .map(day => day.trim().toLowerCase());

        if (!availableDays.includes(selectedDay.toLowerCase())) {
            return res.status(400).json({
                message: `Doctor is not available on ${selectedDay}.`
            });
        }

        // 6. Check doctor's available working hours
        const [startTime, endTime] = (doctor.available_time || "")
            .split("-")
            .map(time => time.trim().slice(0, 5));

        if (!startTime || !endTime) {
            return res.status(400).json({
                message: "Doctor availability time is not configured."
            });
        }

        // Convert HH:MM into minutes
        const convertToMinutes = (time) => {
            const [hours, minutes] = time.split(":").map(Number);
            return hours * 60 + minutes;
        };

        const selectedTime = appointment_time.slice(0, 5);

        const selectedMinutes = convertToMinutes(selectedTime);
        const startMinutes = convertToMinutes(startTime);
        const endMinutes = convertToMinutes(endTime);

        if (
            selectedMinutes < startMinutes ||
            selectedMinutes >= endMinutes
        ) {
            return res.status(400).json({
                message: `Please select a time between ${startTime} and ${endTime}.`
            });
        }

        // 7. Enforce 15-minute appointment intervals
        if (selectedMinutes % 15 !== 0) {
            return res.status(400).json({
                message: "Appointments must be booked in 15-minute intervals."
            });
        }

        // 8. Prevent booking past dates
        const now = new Date();

        const today =
            `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

        if (appointment_date < today) {
            return res.status(400).json({
                message: "You cannot book an appointment for a past date."
            });
        }

        // 9. Prevent booking past times today
        if (appointment_date === today) {

            const currentMinutes =
                now.getHours() * 60 + now.getMinutes();

            if (selectedMinutes <= currentMinutes) {
                return res.status(400).json({
                    message: "Please select a future appointment time."
                });
            }
        }

        // 10. Insert appointment into database
        const [result] = await db.promise().query(
            `INSERT INTO appointments
            (user_id, doctor_id, appointment_date, appointment_time, reason)
            VALUES (?, ?, ?, ?, ?)`,
            [
                user_id,
                doctor_id,
                appointment_date,
                appointment_time,
                reason || null
            ]
        );

        return res.status(201).json({
            message: "Appointment booked successfully!",
            appointmentId: result.insertId
        });

    } catch (error) {

        console.error("Appointment booking error:", error);

        // Handle duplicate appointment slot
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "This appointment slot is already booked. Please select another time."
            });
        }

        return res.status(500).json({
            message: "Failed to book appointment."
        });
    }
};

// Get booked slots for a doctor on a selected date
const getBookedSlots = async (req, res) => {

    try {

        const { doctorId } = req.params;
        const { date } = req.query;

        if (!doctorId || !date) {
            return res.status(400).json({
                message: "Doctor ID and date are required."
            });
        }

        const [appointments] = await db.promise().query(
            `SELECT appointment_time
             FROM appointments
             WHERE doctor_id = ?
             AND appointment_date = ?
             AND status <> 'cancelled'`,
            [doctorId, date]
        );

        const bookedSlots = appointments.map(
            appointment => appointment.appointment_time
        );

        return res.status(200).json({
            bookedSlots
        });

    } catch (error) {

        console.error("Fetching booked slots error:", error);

        return res.status(500).json({
            message: "Failed to fetch booked slots."
        });
    }
};


// Get appointments of logged-in patient
const getMyAppointments = async (req, res) => {

    try {

        const user_id = req.user.id;

        const [appointments] = await db.promise().query(
            `SELECT
                a.id,
                a.doctor_id,
                a.appointment_date,
                a.appointment_time,
                a.reason,
                a.status,
                a.created_at,
                d.name AS doctor_name,
                d.specialization,
                d.consultation_fee
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            WHERE a.user_id = ?
            ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
            [user_id]
        );

        return res.status(200).json({
            appointments
        });

    } catch (error) {

        console.error("Fetching appointments error:", error);

        return res.status(500).json({
            message: "Failed to fetch appointments."
        });
    }
};


// Cancel an appointment
const cancelAppointment = async (req, res) => {

    try {

        const user_id = req.user.id;
        const appointment_id = req.params.id;

        // Check whether appointment belongs to this patient
        const [appointments] = await db.promise().query(
            `SELECT id, status
             FROM appointments
             WHERE id = ? AND user_id = ?`,
            [appointment_id, user_id]
        );

        if (appointments.length === 0) {
            return res.status(404).json({
                message: "Appointment not found."
            });
        }

        // Allow cancellation only for pending appointments
        if (appointments[0].status !== "pending") {
            return res.status(400).json({
                message: "Only pending appointments can be cancelled."
            });
        }

        // Update appointment status
        await db.promise().query(
            `UPDATE appointments
             SET status = 'cancelled'
             WHERE id = ? AND user_id = ?`,
            [appointment_id, user_id]
        );

        return res.status(200).json({
            message: "Appointment cancelled successfully."
        });

    } catch (error) {

        console.error("Appointment cancellation error:", error);

        return res.status(500).json({
            message: "Failed to cancel appointment."
        });
    }
};


module.exports = {
    bookAppointment,
    getMyAppointments,
    cancelAppointment,
    getBookedSlots
};