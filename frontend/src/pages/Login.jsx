
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    LogIn,
    Activity,
    Eye,
    EyeOff
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import "./Login.css";

function Login() {

    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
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

    // Handle login
    const handleSubmit = async (e) => {

        e.preventDefault();

        setMessage("");

        if (!formData.email.trim() || !formData.password) {

            setMessage("Please enter your email and password.");
            setMessageType("error");
            return;

        }

        try {

            setLoading(true);

            const response = await API.post(
                "/auth/login",
                {
                    email: formData.email.trim(),
                    password: formData.password
                }
            );

            const { token, user } = response.data;

            // Update authentication context
            login(token, user);

            setMessage("Login successful!");
            setMessageType("success");

            // Redirect based on user role
            if (user.role === "admin") {
                navigate("/admin");
            } else {
                navigate("/");
            }

        } catch (error) {

            setMessage(
                error.response?.data?.message ||
                "Login failed. Please check your details and try again."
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
                        <LogIn size={25} />
                    </div>

                    <h1>Welcome Back!</h1>

                    <p>
                        Login to manage your medical appointments.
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

                {/* Login Form */}
                <form onSubmit={handleSubmit}>

                    <div className="auth-form-group">

                        <label htmlFor="login-email">
                            Email Address
                        </label>

                        <input
                            id="login-email"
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

                        <label htmlFor="login-password">
                            Password
                        </label>

                        <div className="password-wrapper">

                            <input
                                id="login-password"
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="current-password"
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

                    </div>

                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login to Account"}
                    </button>

                </form>

                {/* Register Link */}
                <p className="auth-switch">

                    Don't have an account?

                    {" "}

                    <Link to="/register">
                        Register here
                    </Link>

                </p>

                <p className="auth-footer">
                    Your health appointments, simplified.
                </p>

            </div>

        </div>

    );

}

export default Login;
