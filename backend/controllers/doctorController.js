const db = require("../config/db");

// GET ALL DOCTORS
const getAllDoctors = (req, res) => {

    db.query(
        "SELECT * FROM doctors ORDER BY id DESC",
        (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: "Unable to fetch doctors"
                });
            }

            res.json(results);
        }
    );
};


// GET DOCTOR BY ID
const getDoctorById = (req, res) => {

    const id = req.params.id;

    db.query(
        "SELECT * FROM doctors WHERE id = ?",
        [id],
        (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (results.length === 0) {
                return res.status(404).json({
                    message: "Doctor not found"
                });
            }

            res.json(results[0]);
        }
    );
};


// ADD DOCTOR
const addDoctor = (req, res) => {

    const {
        name,
        specialization,
        experience,
        qualification,
        available_days,
        available_time,
        consultation_fee
    } = req.body;

    if (!name || !specialization) {
        return res.status(400).json({
            message: "Name and specialization are required"
        });
    }

    const sql = `
        INSERT INTO doctors
        (name, specialization, experience, qualification,
         available_days, available_time, consultation_fee)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        name,
        specialization,
        experience || 0,
        qualification || null,
        available_days || null,
        available_time || null,
        consultation_fee || 0
    ];

    db.query(sql, values, (err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Unable to add doctor"
            });
        }

        res.status(201).json({
            message: "Doctor added successfully",
            doctorId: result.insertId
        });
    });
};


// UPDATE DOCTOR
const updateDoctor = (req, res) => {

    const id = req.params.id;

    const {
        name,
        specialization,
        experience,
        qualification,
        available_days,
        available_time,
        consultation_fee
    } = req.body;

    const sql = `
        UPDATE doctors
        SET name = ?,
            specialization = ?,
            experience = ?,
            qualification = ?,
            available_days = ?,
            available_time = ?,
            consultation_fee = ?
        WHERE id = ?
    `;

    const values = [
        name,
        specialization,
        experience,
        qualification,
        available_days,
        available_time,
        consultation_fee,
        id
    ];

    db.query(sql, values, (err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Unable to update doctor"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        res.json({
            message: "Doctor updated successfully"
        });
    });
};



// DELETE DOCTOR
const deleteDoctor = (req, res) => {

    const id = req.params.id;

    db.query(
        "DELETE FROM doctors WHERE id = ?",
        [id],
        (err, result) => {

            if (err) {
                console.error("DELETE DOCTOR ERROR:", err);

                // Check foreign-key constraint
                if (err.code === "ER_ROW_IS_REFERENCED_2") {
                    return res.status(409).json({
                        message: "Cannot delete this doctor because appointments are associated with this doctor."
                    });
                }

                return res.status(500).json({
                    message: "Unable to delete doctor",
                    error: err.sqlMessage || err.message
                });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: "Doctor not found"
                });
            }

            res.status(200).json({
                message: "Doctor deleted successfully"
            });
        }
    );
};



module.exports = {
    getAllDoctors,
    getDoctorById,
    addDoctor,
    updateDoctor,
    deleteDoctor
};