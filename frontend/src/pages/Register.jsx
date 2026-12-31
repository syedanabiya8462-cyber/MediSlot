
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    UserPlus,
    Activity,
    Eye,
    EyeOff
} from "lucide-react";

import API from "../services/api";
import "./Register.css";

function Register() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // Handle input changes
    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

        setMessage("");

    };

    // Handle registration
    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage("");

        if (
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.password
        ) {

            setMessage("Please fill in all fields.");
            setMessageType("error");
            return;

        }

        if (formData.password.length < 8) {

            setMessage("Password must contain at least 8 characters.");
            setMessageType("error");
            return;

        }

        try {

            setLoading(true);

            const response = await API.post(
                "/auth/register",
                {
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    password: formData.password
                }
            );

            setMessage(
                response.data.message ||
                "Registration successful! Redirecting to login..."
            );

            setMessageType("success");

            // Redirect to login after successful registration
            setTimeout(() => {
                navigate("/login");
            }, 1200);

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            );

            setMessageType("error");

        } finally {

            setLoading(false);

        }

    };

    return (

        <div className="auth-page">

            <div className="auth-card">

                {/* Logo */}
                <Link to="/" className="auth-logo">

                    <Activity size={32} />

                    <h2>MediSlot</h2>

                </Link>

                {/* Heading */}
                <div className="auth-heading">

                    <div className="auth-heading-icon">
                        <UserPlus size={25} />
                    </div>

                    <h1>Create Account</h1>

                    <p>
                        Register to book and manage your medical appointments.
                    </p>

                </div>

                {/* Message */}
                {message && (

                    <div
                        className={`auth-message ${messageType}`}
                        role="alert"
                    >
                        {message}
                    </div>

                )}

                {/* Registration Form */}
                <form onSubmit={handleSubmit}>

                    <div className="auth-form-group">

                        <label htmlFor="register-name">
                            Full Name
                        </label>

                        <input
                            id="register-name"
                            type="text"
                            name="name"
                            placeholder="Enter your full name"
                            value={formData.name}
                            onChange={handleChange}
                            autoComplete="name"
                            required
                        />

                    </div>

                    <div className="auth-form-group">

                        <label htmlFor="register-email">
                            Email Address
                        </label>

                        <input
                            id="register-email"
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            autoComplete="email"
                            required
                        />

                    </div>

                    <div className="auth-form-group">

                        <label htmlFor="register-password">
                            Password
                        </label>

                        <div className="password-wrapper">

                            <input
                                id="register-password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Create a password (minimum 8 characters)"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                minLength={8}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                            >
                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />}
                            </button>

                        </div>

                        <span className="password-hint">
                            Password must contain at least 8 characters.
                        </span>

                    </div>

                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>

                </form>

                {/* Login Link */}
                <p className="auth-switch">

                    Already have an account?

                    {" "}

                    <Link to="/login">
                        Login here
                    </Link>

                </p>

                <p className="auth-footer">
                    Your health appointments, simplified.
                </p>

            </div>

        </div>

    );

}

export default Register;
