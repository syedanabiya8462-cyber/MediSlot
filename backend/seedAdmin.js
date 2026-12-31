require("dotenv").config();

const bcrypt = require("bcryptjs");
const db = require("./config/db");

const createAdmin = async () => {

    const name = "MediSlot Admin";
    const email = "admin@medislot.com";
    const password = "Admin@12345";

    try {

        const hashedPassword = await bcrypt.hash(password, 10);

        db.query(
            `INSERT INTO users (name, email, password, role)
             VALUES (?, ?, ?, 'admin')
             ON DUPLICATE KEY UPDATE role = 'admin'`,
            [name, email, hashedPassword],
            (err) => {

                if (err) {
                    console.log("Admin creation failed:", err.message);
                } else {
                    console.log("Admin account created successfully!");
                    console.log("Email:", email);
                }

                db.end();
            }
        );

    } catch (error) {
        console.log(error.message);
        db.end();
    }
};

createAdmin();