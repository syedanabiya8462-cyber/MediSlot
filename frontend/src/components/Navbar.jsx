
import { NavLink, useNavigate } from "react-router-dom";
import { Activity, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

function Navbar() {
    const { user, isAuthenticated, logout } = useAuth();
    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);

    // Close the mobile menu
    const closeMenu = () => {
        setMenuOpen(false);
    };

    // Handle logout
    const handleLogout = () => {
        logout();
        closeMenu();
        navigate("/login");
    };

    return (
        <nav className="navbar">

            {/* Logo */}
            <NavLink
                to="/"
                className="logo"
                onClick={closeMenu}
            >
                <Activity size={26} />
                <span>MediSlot</span>
            </NavLink>

            {/* Navigation links */}
            <div
                id="main-navigation"
                className={`nav-links ${menuOpen ? "active" : ""}`}
            >

                <NavLink
                    to="/"
                    end
                    onClick={closeMenu}
                >
                    Home
                </NavLink>

                <NavLink
                    to="/doctors"
                    onClick={closeMenu}
                >
                    Find Doctors
                </NavLink>

                {/* Patient navigation */}
                {isAuthenticated && user?.role === "patient" && (
                    <>
                        <NavLink
                            to="/patient-dashboard"
                            onClick={closeMenu}
                        >
                            Dashboard
                        </NavLink>

                        <NavLink
                            to="/my-appointments"
                            onClick={closeMenu}
                        >
                            My Appointments
                        </NavLink>
                    </>
                )}

                {/* Admin navigation */}
                {isAuthenticated && user?.role === "admin" && (
                    <>
                        <NavLink
                            to="/admin"
                            onClick={closeMenu}
                        >
                            Admin Dashboard
                        </NavLink>

                        <NavLink
                            to="/admin/doctors"
                            onClick={closeMenu}
                        >
                            Manage Doctors
                        </NavLink>
                    </>
                )}

                {/* Authentication links */}
                {isAuthenticated ? (
                    <>
                        <span className="welcome-user">
                            Welcome, {user?.name}
                        </span>

                        <button
                            type="button"
                            className="logout-btn"
                            onClick={handleLogout}
                        >
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <NavLink
                            to="/login"
                            onClick={closeMenu}
                        >
                            Login
                        </NavLink>

                        <NavLink
                            to="/register"
                            onClick={closeMenu}
                        >
                            Register
                        </NavLink>
                    </>
                )}

            </div>

            {/* Mobile menu button */}
            <button
                type="button"
                className="menu-toggle"
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label={
                    menuOpen
                        ? "Close navigation menu"
                        : "Open navigation menu"
                }
                aria-expanded={menuOpen}
                aria-controls="main-navigation"
            >
                {menuOpen ? (
                    <X size={25} />
                ) : (
                    <Menu size={25} />
                )}
            </button>

        </nav>
    );
}

export default Navbar;
