import { useEffect, useState } from "react";

import {
    CalendarDays,
    Clock,
    CheckCircle,
    ClipboardList,
    RefreshCw,
    Users,
    Search,
    LayoutDashboard,
    XCircle
} from "lucide-react";

import API from "../services/api";
import "./AdminDashboard.css";

function AdminDashboard() {

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [updatingId, setUpdatingId] = useState(null);

    // Fetch all appointments
    const fetchAppointments = async (isRefresh = false) => {

        try {

            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const token = localStorage.getItem("token");

            const response = await API.get("/admin/appointments", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setAppointments(
                Array.isArray(response.data.appointments)
                    ? response.data.appointments
                    : []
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

    useEffect(() => {
        fetchAppointments();
    }, []);

    // Update appointment status
    const updateStatus = async (id, status) => {

        const confirmAction = window.confirm(
            `Are you sure you want to mark this appointment as ${status}?`
        );

        if (!confirmAction) {
            return;
        }

        try {

            setUpdatingId(id);
            setError("");

            const token = localStorage.getItem("token");

            await API.patch(
                `/admin/appointments/${id}/status`,
                { status },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            await fetchAppointments(true);

        } catch (err) {

            console.error("Status update error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update appointment status."
            );

        } finally {

            setUpdatingId(null);

        }
    };

    // Format appointment date without timezone shifting
    const formatDate = (date) => {

        const datePart = String(date || "").slice(0, 10);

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

    // Format appointment time
    const formatTime = (time) => {

        const timePart = String(time || "").slice(0, 5);

        if (!timePart) {
            return "Unavailable";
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

    // Calculate dashboard statistics
    const total = appointments.length;

    const pending = appointments.filter(
        (appointment) => appointment.status === "pending"
    ).length;

    const confirmed = appointments.filter(
        (appointment) => appointment.status === "confirmed"
    ).length;

    const completed = appointments.filter(
        (appointment) => appointment.status === "completed"
    ).length;

    // Search and filter appointments
    const filteredAppointments = appointments.filter((appointment) => {

        const search = searchTerm.trim().toLowerCase();

        const patientName = String(
            appointment.patient_name || ""
        ).toLowerCase();

        const doctorName = String(
            appointment.doctor_name || ""
        ).toLowerCase();

        const patientEmail = String(
            appointment.patient_email || ""
        ).toLowerCase();

        const matchesSearch =
            patientName.includes(search) ||
            doctorName.includes(search) ||
            patientEmail.includes(search);

        const matchesStatus =
            statusFilter === "all" ||
            appointment.status === statusFilter;

        return matchesSearch && matchesStatus;

    });

    if (loading) {

        return (
            <div className="admin-loading">

                <RefreshCw size={26} className="admin-loading-icon" />

                <p>Loading admin dashboard...</p>

            </div>
        );

    }

    return (

        <div className="admin-dashboard">

            {/* Admin Welcome Section */}

            <section className="admin-header">

                <div className="admin-header-content">

                    <span className="admin-label">
                        ADMINISTRATION
                    </span>

                    <h1>
                        Admin Dashboard
                    </h1>

                    <p>
                        Monitor appointments and manage patient bookings
                        from one place.
                    </p>

                </div>

                <div className="admin-header-icon">
                    <LayoutDashboard size={34} />
                </div>

            </section>


            {/* Error Message */}

            {error && (

                <div className="admin-error" role="alert">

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


            {/* Statistics */}

            <section className="admin-stats">

                <div className="admin-stat-card">

                    <div className="admin-stat-icon total">
                        <ClipboardList />
                    </div>

                    <div>
                        <p>Total Appointments</p>
                        <h2>{total}</h2>
                    </div>

                </div>


                <div className="admin-stat-card">

                    <div className="admin-stat-icon pending">
                        <Clock />
                    </div>

                    <div>
                        <p>Pending</p>
                        <h2>{pending}</h2>
                    </div>

                </div>


                <div className="admin-stat-card">

                    <div className="admin-stat-icon confirmed">
                        <CheckCircle />
                    </div>

                    <div>
                        <p>Confirmed</p>
                        <h2>{confirmed}</h2>
                    </div>

                </div>


                <div className="admin-stat-card">

                    <div className="admin-stat-icon completed">
                        <CalendarDays />
                    </div>

                    <div>
                        <p>Completed</p>
                        <h2>{completed}</h2>
                    </div>

                </div>

            </section>


            {/* Appointment Management */}

            <section className="admin-table-container">

                <div className="admin-table-header">

                    <div className="admin-table-title">

                        <h2>Appointment Management</h2>

                        <p>
                            Review and update patient appointments.
                        </p>

                    </div>


                    <button
                        type="button"
                        className="refresh-btn"
                        onClick={() => fetchAppointments(true)}
                        disabled={refreshing || updatingId !== null}
                    >

                        <RefreshCw
                            size={16}
                            className={refreshing ? "admin-spinning" : ""}
                        />

                        {refreshing ? "Refreshing..." : "Refresh"}

                    </button>

                </div>


                {/* Search and Filter */}

                <div className="admin-filters">

                    <div className="admin-search-box">

                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search patient, doctor or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                    </div>


                    <div className="admin-filter-box">

                        <Users size={17} />

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            aria-label="Filter appointments by status"
                        >

                            <option value="all">
                                All Appointments
                            </option>

                            <option value="pending">
                                Pending
                            </option>

                            <option value="confirmed">
                                Confirmed
                            </option>

                            <option value="completed">
                                Completed
                            </option>

                            <option value="cancelled">
                                Cancelled
                            </option>

                        </select>

                    </div>

                </div>


                {/* Appointment Table */}

                {filteredAppointments.length === 0 ? (

                    <div className="admin-empty-state">

                        <ClipboardList size={38} />

                        <h3>No Appointments Found</h3>

                        <p>
                            No appointments match your current search or filter.
                        </p>

                        {(searchTerm || statusFilter !== "all") && (

                            <button
                                type="button"
                                onClick={() => {
                                    setSearchTerm("");
                                    setStatusFilter("all");
                                }}
                            >
                                Clear Filters
                            </button>

                        )}

                    </div>

                ) : (

                    <div className="admin-table-wrapper">

                        <table className="admin-table">

                            <thead>

                                <tr>
                                    <th>ID</th>
                                    <th>Patient Details</th>
                                    <th>Doctor Details</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>

                            </thead>


                            <tbody>

                                {filteredAppointments.map((appointment) => (

                                    <tr key={appointment.id}>

                                        <td>
                                            <span className="appointment-id">
                                                #{appointment.id}
                                            </span>
                                        </td>


                                        <td>

                                            <div className="table-person">

                                                <strong>
                                                    {appointment.patient_name || "Unknown Patient"}
                                                </strong>

                                                <small>
                                                    {appointment.patient_email || "No email"}
                                                </small>

                                            </div>

                                        </td>


                                        <td>

                                            <div className="table-person">

                                                <strong>
                                                    Dr. {String(
                                                        appointment.doctor_name || "Unknown Doctor"
                                                    ).replace(/^Dr\.?\s*/i, "")}
                                                </strong>

                                                <small>
                                                    {appointment.specialization || "Not specified"}
                                                </small>

                                            </div>

                                        </td>


                                        <td>
                                            {formatDate(
                                                appointment.appointment_date
                                            )}
                                        </td>


                                        <td>
                                            {formatTime(
                                                appointment.appointment_time
                                            )}
                                        </td>


                                        <td>

                                            <span
                                                className={`status ${appointment.status}`}
                                            >
                                                {appointment.status}
                                            </span>

                                        </td>


                                        <td>

                                            <div className="admin-action-buttons">

                                                {appointment.status === "pending" && (

                                                    <>

                                                        <button
                                                            type="button"
                                                            className="action-btn confirm-btn"
                                                            onClick={() =>
                                                                updateStatus(
                                                                    appointment.id,
                                                                    "confirmed"
                                                                )
                                                            }
                                                            disabled={updatingId !== null}
                                                        >
                                                            {updatingId === appointment.id
                                                                ? "Updating..."
                                                                : "Confirm"}
                                                        </button>


                                                        <button
                                                            type="button"
                                                            className="action-btn cancel-btn"
                                                            onClick={() =>
                                                                updateStatus(
                                                                    appointment.id,
                                                                    "cancelled"
                                                                )
                                                            }
                                                            disabled={updatingId !== null}
                                                        >
                                                            Cancel
                                                        </button>

                                                    </>

                                                )}


                                                {appointment.status === "confirmed" && (

                                                    <button
                                                        type="button"
                                                        className="action-btn complete-btn"
                                                        onClick={() =>
                                                            updateStatus(
                                                                appointment.id,
                                                                "completed"
                                                            )
                                                        }
                                                        disabled={updatingId !== null}
                                                    >
                                                        {updatingId === appointment.id
                                                            ? "Updating..."
                                                            : "Complete"}
                                                    </button>

                                                )}


                                                {(appointment.status === "completed" ||
                                                    appointment.status === "cancelled") && (

                                                    <span className="no-action">
                                                        No actions
                                                    </span>

                                                )}

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}


                <div className="admin-table-footer">

                    Showing {filteredAppointments.length} of {total} appointments

                </div>

            </section>

        </div>

    );

}

export default AdminDashboard;