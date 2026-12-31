
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    CalendarDays,
    Clock,
    CheckCircle,
    ClipboardList,
    RefreshCw,
    XCircle,
    ArrowRight
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./PatientDashboard.css";

function PatientDashboard() {

    const { user } = useAuth();

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [cancellingId, setCancellingId] = useState(null);

    // Fetch patient's appointments
    const fetchAppointments = async (isRefresh = false) => {

        try {

            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const token = localStorage.getItem("token");

            const response = await API.get("/appointments/my", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = response.data;

            setAppointments(
                Array.isArray(data)
                    ? data
                    : data.appointments || []
            );

        } catch (err) {

            console.error("Error fetching appointments:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load appointments. Please try again."
            );

        } finally {

            setLoading(false);
            setRefreshing(false);

        }
    };

    // Cancel an appointment
    const handleCancelAppointment = async (appointmentId) => {

        const confirmCancel = window.confirm(
            "Are you sure you want to cancel this appointment?"
        );

        if (!confirmCancel) {
            return;
        }

        try {

            setCancellingId(appointmentId);
            setError("");

            const token = localStorage.getItem("token");

            await API.patch(
                `/appointments/${appointmentId}/cancel`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            await fetchAppointments(true);

            alert("Appointment cancelled successfully!");

        } catch (err) {

            console.error("Cancellation error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to cancel appointment."
            );

        } finally {

            setCancellingId(null);

        }
    };

    useEffect(() => {
        fetchAppointments();
    }, []);

    // Convert MySQL date and time into a JavaScript Date
    const getAppointmentDateTime = (appointment) => {

        const datePart = String(appointment.appointment_date)
            .slice(0, 10);

        const timePart = String(appointment.appointment_time)
            .slice(0, 8);

        const dateTime = new Date(`${datePart}T${timePart}`);

        return isNaN(dateTime.getTime()) ? null : dateTime;
    };

    // Format appointment date without timezone shifting
    const formatDate = (date) => {

        const datePart = String(date).slice(0, 10);

        const formattedDate = new Date(`${datePart}T00:00:00`);

        if (isNaN(formattedDate.getTime())) {
            return "Invalid Date";
        }

        return formattedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    // Format doctor name without duplicate Dr. prefix
    const formatDoctorName = (name) => {

        return String(name || "Unknown Doctor")
            .replace(/^Dr\.?\s*/i, "");

    };

    // Format appointment time
    const formatTime = (time) => {

        const timePart = String(time || "").slice(0, 5);

        if (!timePart) {
            return "Time unavailable";
        }

        const [hours, minutes] = timePart.split(":");

        const date = new Date();
        date.setHours(Number(hours), Number(minutes), 0, 0);

        return date.toLocaleTimeString("en-IN", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true
        });
    };

    // Appointment statistics
    const totalAppointments = appointments.length;

    const confirmedAppointments = appointments.filter(
        (appointment) => appointment.status === "confirmed"
    ).length;

    const pendingAppointments = appointments.filter(
        (appointment) => appointment.status === "pending"
    ).length;

    const completedAppointments = appointments.filter(
        (appointment) => appointment.status === "completed"
    ).length;

    const cancelledAppointments = appointments.filter(
        (appointment) => appointment.status === "cancelled"
    ).length;

    // Upcoming appointments
    const upcomingAppointments = appointments
        .filter((appointment) => {

            const appointmentDateTime =
                getAppointmentDateTime(appointment);

            return (
                appointmentDateTime !== null &&
                appointmentDateTime >= new Date() &&
                appointment.status !== "cancelled" &&
                appointment.status !== "completed"
            );

        })
        .sort((a, b) => {

            return (
                getAppointmentDateTime(a) -
                getAppointmentDateTime(b)
            );

        });

    // Five most recent appointments
    const recentAppointments = [...appointments]
        .filter((appointment) => {
            return getAppointmentDateTime(appointment) !== null;
        })
        .sort((a, b) => {

            return (
                getAppointmentDateTime(b) -
                getAppointmentDateTime(a)
            );

        })
        .slice(0, 5);

    if (loading) {

        return (
            <div className="dashboard-loading">
                <RefreshCw size={25} className="loading-icon" />
                <p>Loading your dashboard...</p>
            </div>
        );

    }

    return (

        <div className="patient-dashboard">

            {/* Dashboard Welcome Section */}

            <section className="dashboard-welcome">

                <div className="welcome-content">

                    <span className="welcome-label">
                        PATIENT DASHBOARD
                    </span>

                    <h1>
                        Welcome, {user?.name || "Patient"}!
                    </h1>

                    <p>
                        Manage your healthcare appointments and stay
                        up to date with your health journey.
                    </p>

                </div>

                <Link to="/doctors" className="find-doctor-btn">
                    <CalendarDays size={18} />
                    Find a Doctor
                    <ArrowRight size={16} />
                </Link>

            </section>


            {/* Error Message */}

            {error && (

                <div className="dashboard-error" role="alert">

                    <XCircle size={19} />

                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={() => fetchAppointments()}
                    >
                        Try Again
                    </button>

                </div>

            )}


            {/* Appointment Statistics */}

            <section className="dashboard-stats">

                <div className="stat-card">

                    <div className="stat-icon total-icon">
                        <ClipboardList />
                    </div>

                    <h2>{totalAppointments}</h2>

                    <p>Total Appointments</p>

                </div>


                <div className="stat-card">

                    <div className="stat-icon confirmed-icon">
                        <CheckCircle />
                    </div>

                    <h2>{confirmedAppointments}</h2>

                    <p>Confirmed</p>

                </div>


                <div className="stat-card">

                    <div className="stat-icon pending-icon">
                        <Clock />
                    </div>

                    <h2>{pendingAppointments}</h2>

                    <p>Pending</p>

                </div>


                <div className="stat-card">

                    <div className="stat-icon completed-icon">
                        <CalendarDays />
                    </div>

                    <h2>{completedAppointments}</h2>

                    <p>Completed</p>

                </div>


                <div className="stat-card">

                    <div className="stat-icon cancelled-icon">
                        <XCircle />
                    </div>

                    <h2>{cancelledAppointments}</h2>

                    <p>Cancelled</p>

                </div>

            </section>


            {/* Upcoming Appointments */}

            <section className="upcoming-section">

                <div className="section-heading">

                    <div>
                        <h2>Upcoming Appointments</h2>

                        <p>
                            Your scheduled doctor visits
                        </p>
                    </div>

                    <div className="dashboard-actions">

                        <button
                            type="button"
                            className="refresh-btn"
                            onClick={() => fetchAppointments(true)}
                            disabled={refreshing || cancellingId !== null}
                        >

                            <RefreshCw
                                size={16}
                                className={refreshing ? "spinning" : ""}
                            />

                            {refreshing ? "Refreshing..." : "Refresh"}

                        </button>

                        <Link to="/my-appointments">
                            View All
                            <ArrowRight size={15} />
                        </Link>

                    </div>

                </div>


                {upcomingAppointments.length === 0 ? (

                    <div className="no-appointments">

                        <div className="empty-icon">
                            <CalendarDays size={32} />
                        </div>

                        <h3>No Upcoming Appointments</h3>

                        <p>
                            You haven't booked any upcoming appointments yet.
                        </p>

                        <Link to="/doctors">
                            Book an Appointment
                        </Link>

                    </div>

                ) : (

                    <div className="upcoming-list">

                        {upcomingAppointments.slice(0, 5).map(
                            (appointment) => (

                                <div
                                    className="upcoming-card"
                                    key={appointment.id}
                                >

                                    <div className="appointment-doctor">

                                        <div className="doctor-avatar">
                                            <span>
                                                {formatDoctorName(
                                                    appointment.doctor_name
                                                ).charAt(0).toUpperCase()}
                                            </span>
                                        </div>

                                        <div>
                                            <h3>
                                                Dr. {formatDoctorName(
                                                    appointment.doctor_name
                                                )}
                                            </h3>

                                            <p>
                                                {appointment.specialization}
                                            </p>
                                        </div>

                                    </div>


                                    <div className="appointment-detail">

                                        <CalendarDays size={17} />

                                        <span>
                                            {formatDate(
                                                appointment.appointment_date
                                            )}
                                        </span>

                                    </div>


                                    <div className="appointment-detail">

                                        <Clock size={17} />

                                        <span>
                                            {formatTime(
                                                appointment.appointment_time
                                            )}
                                        </span>

                                    </div>


                                    <div className="appointment-actions">

                                        <span
                                            className={`appointment-status ${appointment.status}`}
                                        >
                                            {appointment.status}
                                        </span>

                                        {appointment.status === "pending" && (

                                            <button
                                                type="button"
                                                className="cancel-appointment-btn"
                                                onClick={() =>
                                                    handleCancelAppointment(
                                                        appointment.id
                                                    )
                                                }
                                                disabled={
                                                    cancellingId !== null
                                                }
                                            >
                                                {cancellingId === appointment.id
                                                    ? "Cancelling..."
                                                    : "Cancel"}
                                            </button>

                                        )}

                                    </div>

                                </div>

                            )
                        )}

                    </div>

                )}

            </section>


            {/* Recent Appointment Activity */}

            <section className="recent-activity-section">

                <div className="section-heading">

                    <div>
                        <h2>Recent Appointment Activity</h2>

                        <p>
                            Your latest appointment history
                        </p>
                    </div>

                    <Link to="/my-appointments">
                        View All
                        <ArrowRight size={15} />
                    </Link>

                </div>


                {recentAppointments.length === 0 ? (

                    <div className="no-appointments recent-empty">

                        <ClipboardList size={35} />

                        <h3>No Appointment Activity</h3>

                        <p>
                            Your appointment history will appear here.
                        </p>

                    </div>

                ) : (

                    <div className="recent-activity-list">

                        {recentAppointments.map((appointment) => (

                            <div
                                className="recent-activity-card"
                                key={appointment.id}
                            >

                                <div className="activity-doctor">

                                    <div className="activity-icon">
                                        <CalendarDays size={19} />
                                    </div>

                                    <div>

                                        <h3>
                                            Dr. {formatDoctorName(
                                                appointment.doctor_name
                                            )}
                                        </h3>

                                        <p>
                                            {appointment.specialization}
                                        </p>

                                    </div>

                                </div>


                                <div className="activity-date">

                                    <CalendarDays size={16} />

                                    {formatDate(
                                        appointment.appointment_date
                                    )}

                                </div>


                                <span
                                    className={`appointment-status ${appointment.status}`}
                                >
                                    {appointment.status}
                                </span>

                            </div>

                        ))}

                    </div>

                )}

            </section>

        </div>

    );

}

export default PatientDashboard;
