
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Doctors.css";

import {
    Search,
    Stethoscope,
    Clock,
    CalendarDays,
    ArrowRight,
    UserRound,
    X
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function Doctors() {
    const [doctors, setDoctors] = useState([]);
    const [search, setSearch] = useState("");
    const [specialization, setSpecialization] = useState("All");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Appointment states
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [appointmentDate, setAppointmentDate] = useState("");
    const [appointmentTime, setAppointmentTime] = useState("");
    const [reason, setReason] = useState("");

    const [bookingLoading, setBookingLoading] = useState(false);
    const [bookingMessage, setBookingMessage] = useState("");
    const [bookingError, setBookingError] = useState(false);

    // Available slot states
    const [bookedSlots, setBookedSlots] = useState([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [slotsError, setSlotsError] = useState("");

    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuth();

    // Get today's date in YYYY-MM-DD format
    const getToday = () => {
        const now = new Date();

        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    };

    const today = getToday();

    // Convert HH:MM into minutes
    const convertToMinutes = (time) => {
        const [hours, minutes] = time.split(":").map(Number);
        return hours * 60 + minutes;
    };

    // Fetch doctors
    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const response = await API.get("/doctors");

                const doctorList = Array.isArray(response.data)
                    ? response.data
                    : response.data.doctors || [];

                setDoctors(doctorList);
            } catch (err) {
                console.error("Fetching doctors error:", err);
                setError("Unable to load doctors. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchDoctors();
    }, []);

    // Fetch booked appointment slots
    const fetchBookedSlots = async (doctorId, date) => {
        try {
            setSlotsLoading(true);
            setSlotsError("");
            setBookedSlots([]);
            setAppointmentTime("");

            const response = await API.get(
                `/appointments/booked-slots/${doctorId}?date=${date}`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            const slots = (response.data.bookedSlots || [])
                .map(time => time.slice(0, 5));

            setBookedSlots(slots);
        } catch (err) {
            console.error("Fetching booked slots error:", err);

            setSlotsError(
                "Unable to load available slots. Please try again."
            );
        } finally {
            setSlotsLoading(false);
        }
    };

    // Generate 15-minute appointment slots
    const generateTimeSlots = (startTime, endTime) => {
        const slots = [];

        const start = convertToMinutes(startTime);
        const end = convertToMinutes(endTime);

        if (
            !Number.isFinite(start) ||
            !Number.isFinite(end) ||
            end <= start
        ) {
            return slots;
        }

        for (let minutes = start; minutes < end; minutes += 15) {
            const hours = Math.floor(minutes / 60);
            const mins = minutes % 60;

            const time =
                `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;

            slots.push(time);
        }

        return slots;
    };

    // Get unique specializations
    const specializations = [
        "All",
        ...new Set(
            doctors
                .map(doctor => doctor.specialization)
                .filter(Boolean)
        )
    ];

    // Search and filter doctors
    const filteredDoctors = doctors.filter(doctor => {
        const doctorName = (doctor.name || "").toLowerCase();

        const doctorSpecialization =
            (doctor.specialization || "").toLowerCase();

        const searchValue = search.toLowerCase();

        const matchesSearch =
            doctorName.includes(searchValue) ||
            doctorSpecialization.includes(searchValue);

        const matchesSpecialization =
            specialization === "All" ||
            doctor.specialization === specialization;

        return matchesSearch && matchesSpecialization;
    });

    // Validate appointment date
    const handleAppointmentDateChange = (e) => {
        const selectedDate = e.target.value;

        setAppointmentDate("");
        setAppointmentTime("");
        setBookedSlots([]);
        setSlotsError("");
        setBookingMessage("");
        setBookingError(false);

        if (!selectedDate || !selectedDoctor) return;

        if (selectedDate < getToday()) {
            setBookingError(true);
            setBookingMessage("Please select today or a future date.");
            return;
        }

        const date = new Date(`${selectedDate}T00:00:00`);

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

        const availableDays = (selectedDoctor.available_days || "")
            .split(",")
            .map(day => day.trim().toLowerCase());

        if (!availableDays.includes(selectedDay.toLowerCase())) {
            setBookingError(true);

            setBookingMessage(
                `Doctor is not available on ${selectedDay}. Please select another date.`
            );

            return;
        }

        setAppointmentDate(selectedDate);
        fetchBookedSlots(selectedDoctor.id, selectedDate);
    };

    // Select appointment time
    const handleAppointmentTimeChange = (selectedTime) => {
        setBookingMessage("");
        setBookingError(false);

        if (!appointmentDate) {
            setBookingError(true);
            setBookingMessage("Please select an appointment date first.");
            return;
        }

        if (bookedSlots.includes(selectedTime)) {
            setBookingError(true);
            setBookingMessage("This appointment slot is already booked.");
            return;
        }

        if (appointmentDate === getToday()) {
            const now = new Date();

            const currentMinutes =
                now.getHours() * 60 + now.getMinutes();

            if (convertToMinutes(selectedTime) <= currentMinutes) {
                setBookingError(true);
                setBookingMessage("Please select a future time.");
                return;
            }
        }

        setAppointmentTime(selectedTime);
    };

    // Open booking form
    const handleBookClick = (doctor) => {
        setBookingMessage("");
        setBookingError(false);

        if (!isAuthenticated) {
            navigate("/login");
            return;
        }

        if (user?.role !== "patient") {
            setBookingError(true);

            setBookingMessage(
                "Only patients can book appointments."
            );

            return;
        }

        setSelectedDoctor(doctor);
        setAppointmentDate("");
        setAppointmentTime("");
        setReason("");

        setBookedSlots([]);
        setSlotsError("");
    };

    // Submit appointment
    const handleBookingSubmit = async (e) => {
        e.preventDefault();

        if (!selectedDoctor || !appointmentDate || !appointmentTime) {
            setBookingError(true);
            setBookingMessage(
                "Please select a valid appointment date and time."
            );
            return;
        }

        try {
            setBookingLoading(true);
            setBookingMessage("");
            setBookingError(false);

            const response = await API.post(
                "/appointments",
                {
                    doctor_id: selectedDoctor.id,
                    appointment_date: appointmentDate,
                    appointment_time: appointmentTime,
                    reason
                },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            const bookedDate = appointmentDate;
            const bookedDoctorId = selectedDoctor.id;

            setBookingMessage(
                response.data.message ||
                "Appointment booked successfully!"
            );

            setBookingError(false);

            // Keep the selected date visible and refresh its slots
            setAppointmentTime("");
            setReason("");

            await fetchBookedSlots(bookedDoctorId, bookedDate);
        } catch (err) {
            console.error("Booking error:", err);

            setBookingError(true);

            setBookingMessage(
                err.response?.data?.message ||
                "Unable to book appointment. Please try again."
            );

            // Refresh slots in case another patient booked simultaneously
            if (appointmentDate && selectedDoctor) {
                await fetchBookedSlots(
                    selectedDoctor.id,
                    appointmentDate
                );
            }
        } finally {
            setBookingLoading(false);
        }
    };

    // Cancel booking form
    const handleCancelBooking = () => {
        setSelectedDoctor(null);
        setAppointmentDate("");
        setAppointmentTime("");
        setReason("");

        setBookedSlots([]);
        setSlotsError("");

        setBookingMessage("");
        setBookingError(false);
    };

    return (
        <div className="doctors-page">

            {/* PAGE HEADER */}
            <section className="doctors-header">
                <span>OUR MEDICAL PROFESSIONALS</span>

                <h1>Find the Right Doctor for You</h1>

                <p>
                    Explore our qualified doctors and find the right
                    specialist for your healthcare needs.
                </p>
            </section>

            {/* SEARCH AND FILTER */}
            <section className="doctor-search-section">

                <div className="doctor-search-box">
                    <Search size={21} />

                    <input
                        type="text"
                        placeholder="Search by doctor name or specialization..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        aria-label="Search doctors"
                    />

                    {search && (
                        <button
                            type="button"
                            className="clear-search-btn"
                            onClick={() => setSearch("")}
                            aria-label="Clear search"
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>

                <div className="specialization-filter">
                    <Stethoscope size={20} />

                    <select
                        value={specialization}
                        onChange={e => setSpecialization(e.target.value)}
                        aria-label="Filter by specialization"
                    >
                        {specializations.map(item => (
                            <option key={item} value={item}>
                                {item === "All"
                                    ? "All Specializations"
                                    : item}
                            </option>
                        ))}
                    </select>
                </div>

            </section>

            {/* BOOKING FORM */}
            {selectedDoctor && (
                <section className="booking-section">

                    <div className="booking-card">

                        <div className="booking-card-header">
                            <div>
                                <span className="booking-eyebrow">
                                    APPOINTMENT BOOKING
                                </span>

                                <h2>Book Your Appointment</h2>

                                <p className="booking-doctor-name">
                                    Dr. {selectedDoctor.name}
                                </p>

                                <p className="booking-specialization">
                                    {selectedDoctor.specialization}
                                </p>
                            </div>

                            <button
                                type="button"
                                className="close-booking-btn"
                                onClick={handleCancelBooking}
                                aria-label="Close booking form"
                                disabled={bookingLoading}
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <div className="doctor-availability-info">
                            <p>
                                <strong>Available Days:</strong>{" "}
                                {selectedDoctor.available_days || "Not specified"}
                            </p>

                            <p>
                                <strong>Available Time:</strong>{" "}
                                {selectedDoctor.available_time || "Not specified"}
                            </p>
                        </div>

                        <form onSubmit={handleBookingSubmit}>

                            <label htmlFor="appointment-date">
                                Appointment Date
                            </label>

                            <input
                                id="appointment-date"
                                type="date"
                                value={appointmentDate}
                                min={today}
                                onChange={handleAppointmentDateChange}
                                required
                            />

                            <label>
                                Select Appointment Time
                            </label>

                            {!appointmentDate && (
                                <p className="availability-hint">
                                    Please select a date to view available slots.
                                </p>
                            )}

                            {slotsLoading && (
                                <p className="slots-loading">
                                    Loading available slots...
                                </p>
                            )}

                            {slotsError && (
                                <p className="error-message">
                                    {slotsError}
                                </p>
                            )}

                            {appointmentDate &&
                                !slotsLoading &&
                                !slotsError && (

                                <div className="time-slots-grid">

                                    {(() => {
                                        const [startTime, endTime] =
                                            (selectedDoctor.available_time || "")
                                                .split("-")
                                                .map(time => time.trim().slice(0, 5));

                                        if (!startTime || !endTime) {
                                            return (
                                                <p className="error-message">
                                                    Doctor availability time is not configured.
                                                </p>
                                            );
                                        }

                                        const slots = generateTimeSlots(
                                            startTime,
                                            endTime
                                        );

                                        if (slots.length === 0) {
                                            return (
                                                <p>
                                                    No appointment slots available.
                                                </p>
                                            );
                                        }

                                        return slots.map(slot => {
                                            const isBooked =
                                                bookedSlots.includes(slot);

                                            const now = new Date();

                                            const currentMinutes =
                                                now.getHours() * 60 +
                                                now.getMinutes();

                                            const isPast =
                                                appointmentDate === getToday() &&
                                                convertToMinutes(slot) <= currentMinutes;

                                            const isDisabled =
                                                isBooked || isPast;

                                            return (
                                                <button
                                                    type="button"
                                                    key={slot}
                                                    disabled={
                                                        isDisabled ||
                                                        bookingLoading
                                                    }
                                                    className={`time-slot ${
                                                        appointmentTime === slot
                                                            ? "selected"
                                                            : ""
                                                    } ${
                                                        isBooked
                                                            ? "booked"
                                                            : ""
                                                    } ${
                                                        isPast && !isBooked
                                                            ? "past"
                                                            : ""
                                                    }`}
                                                    onClick={() =>
                                                        handleAppointmentTimeChange(slot)
                                                    }
                                                >
                                                    {slot}

                                                    {isBooked && (
                                                        <span>Booked</span>
                                                    )}

                                                    {isPast && !isBooked && (
                                                        <span>Passed</span>
                                                    )}
                                                </button>
                                            );
                                        });
                                    })()}

                                </div>
                            )}

                            <div className="slot-legend">
                                <span>
                                    <i className="legend-available"></i>
                                    Available
                                </span>

                                <span>
                                    <i className="legend-selected"></i>
                                    Selected
                                </span>

                                <span>
                                    <i className="legend-booked"></i>
                                    Booked / Passed
                                </span>
                            </div>

                            <p className="availability-hint">
                                Each appointment slot is 15 minutes.
                            </p>

                            <label htmlFor="appointment-reason">
                                Reason for Consultation
                            </label>

                            <textarea
                                id="appointment-reason"
                                value={reason}
                                onChange={e => setReason(e.target.value)}
                                placeholder="Briefly describe your health concern..."
                                rows="4"
                            />

                            <div className="booking-buttons">

                                <button
                                    type="submit"
                                    className="confirm-booking-btn"
                                    disabled={
                                        bookingLoading ||
                                        slotsLoading ||
                                        !!slotsError ||
                                        !appointmentDate ||
                                        !appointmentTime
                                    }
                                >
                                    {bookingLoading
                                        ? "Booking..."
                                        : "Confirm Appointment"}
                                </button>

                                <button
                                    type="button"
                                    className="cancel-booking-btn"
                                    onClick={handleCancelBooking}
                                    disabled={bookingLoading}
                                >
                                    Cancel
                                </button>

                            </div>

                            {bookingMessage && (
                                <p
                                    role="status"
                                    className={
                                        bookingError
                                            ? "booking-message error-message"
                                            : "booking-message success-message"
                                    }
                                >
                                    {bookingMessage}
                                </p>
                            )}

                        </form>

                    </div>
                </section>
            )}

            {/* DOCTORS RESULTS HEADING */}
            {!loading && !error && (
                <div className="doctor-results-heading">
                    <div>
                        <span className="results-eyebrow">
                            OUR SPECIALISTS
                        </span>

                        <h2>Available Doctors</h2>
                    </div>

                    <span className="doctor-count">
                        {filteredDoctors.length} doctors found
                    </span>
                </div>
            )}

            {loading && (
                <p className="status-message">
                    Loading doctors...
                </p>
            )}

            {error && (
                <p className="error-message page-error">
                    {error}
                </p>
            )}

            {/* DOCTOR CARDS */}
            {!loading && !error && (
                <section className="all-doctors-grid">

                    {filteredDoctors.length > 0 ? (
                        filteredDoctors.map(doctor => (
                            <div
                                className="full-doctor-card"
                                key={doctor.id}
                            >

                                <div className="full-doctor-avatar">
                                    <UserRound size={48} />
                                </div>

                                <div className="full-doctor-info">

                                    <h3>{doctor.name}</h3>

                                    <span className="doctor-specialty">
                                        {doctor.specialization}
                                    </span>

                                    <p>
                                        <Stethoscope size={16} />
                                        {doctor.qualification ||
                                            "Qualified Medical Professional"}
                                    </p>

                                    <p>
                                        <Clock size={16} />
                                        {doctor.experience || 0} years experience
                                    </p>

                                    <p>
                                        <CalendarDays size={16} />
                                        {doctor.available_days ||
                                            "Contact for availability"}
                                    </p>

                                    <h4>
                                        Consultation Fee: ₹
                                        {doctor.consultation_fee}
                                    </h4>

                                </div>

                                <button
                                    type="button"
                                    className="book-doctor-btn"
                                    onClick={() => handleBookClick(doctor)}
                                >
                                    Book Appointment
                                    <ArrowRight size={17} />
                                </button>

                            </div>
                        ))
                    ) : (
                        <div className="no-doctors">
                            <Search size={40} />

                            <h3>No doctors found</h3>

                            <p>
                                Try another name or specialization.
                            </p>

                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setSpecialization("All");
                                }}
                            >
                                Clear Filters
                            </button>
                        </div>
                    )}

                </section>
            )}

        </div>
    );
}

export default Doctors;
