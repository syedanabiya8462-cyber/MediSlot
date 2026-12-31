
import { useEffect, useState } from "react";

import {
    CalendarDays,
    Clock,
    Stethoscope,
    IndianRupee,
    ClipboardList
} from "lucide-react";

import API from "../services/api";
import "../App.css";

function MyAppointments() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancellingId, setCancellingId] = useState(null);

    // Fetch appointments belonging to the logged-in patient
    useEffect(() => {
        const fetchAppointments = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await API.get(
                    "/appointments/my",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setAppointments(response.data.appointments || []);

            } catch (err) {
                console.error("Fetching appointments error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load your appointments."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchAppointments();
    }, []);

    // Cancel an appointment
    const handleCancelAppointment = async (appointmentId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this appointment?"
        );

        if (!confirmed) return;

        try {
            setCancellingId(appointmentId);

            const token = localStorage.getItem("token");

            const response = await API.patch(
                `/appointments/${appointmentId}/cancel`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            // Update appointment status without reloading the page
            setAppointments((previousAppointments) =>
                previousAppointments.map((appointment) =>
                    appointment.id === appointmentId
                        ? { ...appointment, status: "cancelled" }
                        : appointment
                )
            );

            alert(response.data.message);

        } catch (error) {
            console.error("Cancellation error:", error);

            alert(
                error.response?.data?.message ||
                "Unable to cancel appointment."
            );

        } finally {
            setCancellingId(null);
        }
    };

    // Format date
    const formatDate = (date) => {
        if (!date) return "Not available";

        const datePart = String(date).split("T")[0];
        const [year, month, day] = datePart.split("-");

        return `${day}-${month}-${year}`;
    };

    // Format time
    const formatTime = (time) => {
        if (!time) return "Not available";

        return String(time).slice(0, 5);
    };

    // Get appointment status CSS class
    const getStatusClass = (status) => {
        return `appointment-status ${String(
            status || "pending"
        ).toLowerCase()}`;
    };

    return (
        <div className="my-appointments-page">

            {/* Page Header */}
            <section className="appointments-header">

                <span>YOUR HEALTH, OUR PRIORITY</span>

                <h1>My Appointments</h1>

                <p>
                    View and manage your booked doctor appointments.
                </p>

            </section>

            {/* Loading */}
            {loading && (
                <p className="appointments-message">
                    Loading your appointments...
                </p>
            )}

            {/* Error */}
            {!loading && error && (
                <p className="appointments-error">
                    {error}
                </p>
            )}

            {/* Empty State */}
            {!loading && !error && appointments.length === 0 && (
                <div className="no-appointments">

                    <ClipboardList size={55} />

                    <h2>No Appointments Yet</h2>

                    <p>
                        You haven't booked any appointments.
                        Visit our doctors page to book your first appointment.
                    </p>

                </div>
            )}

            {/* Appointment List */}
            {!loading && !error && appointments.length > 0 && (

                <section className="appointments-list">

                    <div className="appointments-count">

                        <h2>Your Bookings</h2>

                        <span>
                            {appointments.length} appointment(s)
                        </span>

                    </div>

                    {appointments.map((appointment) => (

                        <div
                            className="appointment-card"
                            key={appointment.id}
                        >

                            {/* Doctor Details */}
                            <div className="appointment-card-top">

                                <div className="appointment-doctor-icon">
                                    <Stethoscope size={30} />
                                </div>

                                <div className="appointment-doctor-details">

                                    <h3>
                                        {appointment.doctor_name}
                                    </h3>

                                    <p>
                                        {appointment.specialization}
                                    </p>

                                </div>

                                <span
                                    className={getStatusClass(
                                        appointment.status
                                    )}
                                >
                                    {appointment.status || "Pending"}
                                </span>

                            </div>

                            {/* Appointment Information */}
                            <div className="appointment-details-grid">

                                {/* Date */}
                                <div className="appointment-detail">

                                    <CalendarDays size={19} />

                                    <div>
                                        <span>Date</span>

                                        <strong>
                                            {formatDate(
                                                appointment.appointment_date
                                            )}
                                        </strong>
                                    </div>

                                </div>

                                {/* Time */}
                                <div className="appointment-detail">

                                    <Clock size={19} />

                                    <div>
                                        <span>Time</span>

                                        <strong>
                                            {formatTime(
                                                appointment.appointment_time
                                            )}
                                        </strong>
                                    </div>

                                </div>

                                {/* Consultation Fee */}
                                <div className="appointment-detail">

                                    <IndianRupee size={19} />

                                    <div>
                                        <span>Consultation Fee</span>

                                        <strong>
                                            ₹{appointment.consultation_fee}
                                        </strong>
                                    </div>

                                </div>

                            </div>

                            {/* Consultation Reason */}
                            <div className="appointment-reason">

                                <strong>
                                    Reason for Consultation:
                                </strong>

                                <p>
                                    {appointment.reason ||
                                        "No reason provided"}
                                </p>

                            </div>

                            {/* Appointment Footer */}
                            <div className="appointment-card-footer">

                                <div className="appointment-id">
                                    Appointment ID: #{appointment.id}
                                </div>

                                {/* Show button only for pending appointments */}
                                {appointment.status === "pending" && (

                                    <button
                                        className="cancel-appointment-btn"
                                        onClick={() =>
                                            handleCancelAppointment(
                                                appointment.id
                                            )
                                        }
                                        disabled={
                                            cancellingId === appointment.id
                                        }
                                    >
                                        {cancellingId === appointment.id
                                            ? "Cancelling..."
                                            : "Cancel Appointment"}
                                    </button>

                                )}

                            </div>

                        </div>

                    ))}

                </section>

            )}

        </div>
    );
}

export default MyAppointments;
