const jwt = require("jsonwebtoken");

// Verify whether user is logged in
const verifyToken = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. Please login."
        });
    }

    const token = authHeader.split(" ")[1];

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};


// Check whether user is admin
const verifyAdmin = (req, res, next) => {

    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Admin access required"
        });
    }

    next();
};
// Check whether user is a patient
const verifyPatient = (req, res, next) => {

    if (req.user.role !== "patient") {
        return res.status(403).json({
            message: "Patient access required"
        });
    }

    next();
};

module.exports = {
    verifyToken,
    verifyAdmin,
    verifyPatient
};