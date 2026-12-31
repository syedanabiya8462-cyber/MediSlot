
import { useEffect, useState } from "react";
import API from "../services/api";
import "./AdminDoctors.css";

function AdminDoctors() {

    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedSpecialization, setSelectedSpecialization] = useState("All");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const initialForm = {
        name: "",
        specialization: "",
        experience: "",
        qualification: "",
        available_days: "",
        available_time: "",
        consultation_fee: ""
    };

    const [formData, setFormData] = useState(initialForm);

    // Fetch all doctors
    const fetchDoctors = async () => {

        try {

            setError("");

            const response = await API.get("/doctors");

            // Support both array and object API responses
            const doctorData = Array.isArray(response.data)
                ? response.data
                : response.data.doctors || [];

            setDoctors(doctorData);

        } catch (error) {

            console.error("Error fetching doctors:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load doctors. Please try again."
            );

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    // Handle form input changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));

    };

    // Open add doctor form
    const handleAddDoctor = () => {

        setFormData(initialForm);
        setEditingId(null);
        setShowForm(true);
        setError("");
        setSuccess("");

    };

    // Close doctor form
    const handleCloseForm = () => {

        setShowForm(false);
        setEditingId(null);
        setFormData(initialForm);

    };

    // Add or update doctor
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (saving) return;

        try {

            setSaving(true);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            const doctorData = {
                ...formData,
                experience: Number(formData.experience || 0),
                consultation_fee: Number(formData.consultation_fee || 0)
            };

            if (editingId) {

                await API.put(
                    `/doctors/${editingId}`,
                    doctorData,
                    config
                );

                setSuccess("Doctor updated successfully!");

            } else {

                await API.post(
                    "/doctors",
                    doctorData,
                    config
                );

                setSuccess("Doctor added successfully!");

            }

            setFormData(initialForm);
            setEditingId(null);
            setShowForm(false);

            await fetchDoctors();

        } catch (error) {

            console.error("Error saving doctor:", error);

            setError(
                error.response?.data?.message ||
                "Unable to save doctor. Please try again."
            );

        } finally {

            setSaving(false);

        }

    };

    // Edit doctor
    const handleEdit = (doctor) => {

        setFormData({
            name: doctor.name || "",
            specialization: doctor.specialization || "",
            experience: doctor.experience ?? "",
            qualification: doctor.qualification || "",
            available_days: doctor.available_days || "",
            available_time: doctor.available_time || "",
            consultation_fee: doctor.consultation_fee ?? ""
        });

        setEditingId(doctor.id);
        setShowForm(true);
        setError("");
        setSuccess("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    };

    // Delete doctor
    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this doctor?"
        );

        if (!confirmDelete) return;

        try {

            setDeletingId(id);
            setError("");
            setSuccess("");

            const token = localStorage.getItem("token");

            await API.delete(`/doctors/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setSuccess("Doctor deleted successfully!");

            await fetchDoctors();

        } catch (error) {

            console.error("Error deleting doctor:", error);

            setError(
                error.response?.data?.message ||
                "Unable to delete doctor. Please try again."
            );

        } finally {

            setDeletingId(null);

        }

    };

    // Get unique specializations
    const specializations = [
        ...new Set(
            doctors
                .map((doctor) => doctor.specialization)
                .filter(Boolean)
        )
    ];

    // Search and filter doctors
    const filteredDoctors = doctors.filter((doctor) => {

        const search = searchTerm.toLowerCase();

        const matchesSearch =
            (doctor.name || "").toLowerCase().includes(search) ||
            (doctor.specialization || "").toLowerCase().includes(search);

        const matchesSpecialization =
            selectedSpecialization === "All" ||
            doctor.specialization === selectedSpecialization;

        return matchesSearch && matchesSpecialization;

    });

    if (loading) {

        return (
            <div className="admin-doctors loading-state">
                <div className="loading-spinner"></div>
                <h2>Loading doctors...</h2>
            </div>
        );

    }

    return (

        <div className="admin-doctors">

            {/* Page Header */}
            <div className="doctors-header">

                <div>
                    <span className="admin-page-label">
                        ADMINISTRATION
                    </span>

                    <h1>Doctor Management</h1>

                    <p>
                        Add, edit, search and manage MediSlot doctors.
                    </p>
                </div>

                <button
                    className="add-doctor-btn"
                    onClick={showForm ? handleCloseForm : handleAddDoctor}
                >
                    {showForm ? "Close Form" : "+ Add Doctor"}
                </button>

            </div>

            {/* Error Message */}
            {error && (
                <div className="admin-doctor-alert error-alert">
                    {error}
                </div>
            )}

            {/* Success Message */}
            {success && (
                <div className="admin-doctor-alert success-alert">
                    {success}
                </div>
            )}

            {/* Add / Edit Form */}
            {showForm && (

                <form
                    className="doctor-form"
                    onSubmit={handleSubmit}
                >

                    <div className="form-heading">

                        <div>
                            <h2>
                                {editingId ? "Edit Doctor Details" : "Add New Doctor"}
                            </h2>

                            <p>
                                Enter the doctor's information below.
                            </p>
                        </div>

                    </div>

                    <div className="doctor-form-grid">

                        <div className="form-group">
                            <label>Doctor Name *</label>

                            <input
                                type="text"
                                name="name"
                                placeholder="Enter doctor name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Specialization *</label>

                            <input
                                type="text"
                                name="specialization"
                                placeholder="e.g. Cardiologist"
                                value={formData.specialization}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Experience (Years)</label>

                            <input
                                type="number"
                                name="experience"
                                placeholder="Enter experience"
                                value={formData.experience}
                                onChange={handleChange}
                                min="0"
                            />
                        </div>

                        <div className="form-group">
                            <label>Qualification</label>

                            <input
                                type="text"
                                name="qualification"
                                placeholder="e.g. MBBS, MD"
                                value={formData.qualification}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Available Days</label>

                            <input
                                type="text"
                                name="available_days"
                                placeholder="e.g. Monday, Wednesday, Friday"
                                value={formData.available_days}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Available Time</label>

                            <input
                                type="text"
                                name="available_time"
                                placeholder="e.g. 09:00-17:00"
                                value={formData.available_time}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label>Consultation Fee (₹)</label>

                            <input
                                type="number"
                                name="consultation_fee"
                                placeholder="Enter consultation fee"
                                value={formData.consultation_fee}
                                onChange={handleChange}
                                min="0"
                            />
                        </div>

                    </div>

                    <div className="doctor-form-actions">

                        <button
                            type="submit"
                            className="save-doctor-btn"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Update Doctor"
                                    : "Save Doctor"}
                        </button>

                        <button
                            type="button"
                            className="close-form-btn"
                            onClick={handleCloseForm}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                    </div>

                </form>

            )}

            {/* Doctor List */}
            <div className="doctors-list">

                <div className="doctors-list-header">

                    <div>
                        <h2>Registered Doctors</h2>

                        <p>
                            Showing {filteredDoctors.length} of {doctors.length} doctors
                        </p>
                    </div>

                </div>

                {/* Search and Filter */}
                <div className="doctor-filters">

                    <div className="doctor-search">

                        <span>⌕</span>

                        <input
                            type="text"
                            placeholder="Search by doctor name or specialization..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                    </div>

                    <select
                        value={selectedSpecialization}
                        onChange={(e) => setSelectedSpecialization(e.target.value)}
                    >
                        <option value="All">All Specializations</option>

                        {specializations.map((specialization) => (
                            <option
                                key={specialization}
                                value={specialization}
                            >
                                {specialization}
                            </option>
                        ))}

                    </select>

                </div>

                {/* Doctor Cards */}
                {filteredDoctors.length === 0 ? (

                    <div className="no-doctors">

                        <h3>No doctors found</h3>

                        <p>
                            {doctors.length === 0
                                ? "Start by adding a doctor to MediSlot."
                                : "Try changing your search or specialization filter."}
                        </p>

                        {doctors.length === 0 && (
                            <button
                                className="add-doctor-btn"
                                onClick={handleAddDoctor}
                            >
                                + Add Your First Doctor
                            </button>
                        )}

                    </div>

                ) : (

                    <div className="doctors-grid">

                        {filteredDoctors.map((doctor) => (

                            <div
                                className="doctor-admin-card"
                                key={doctor.id}
                            >

                                <div className="doctor-card-top">

                                    <div className="doctor-avatar">
                                        {(doctor.name || "D").charAt(0).toUpperCase()}
                                    </div>

                                    <span className="doctor-specialization">
                                        {doctor.specialization}
                                    </span>

                                </div>

                                <h3>{doctor.name}</h3>

                                <p className="doctor-qualification">
                                    {doctor.qualification || "Qualification not provided"}
                                </p>

                                <div className="doctor-details">

                                    <p>
                                        <strong>Experience:</strong>{" "}
                                        {doctor.experience ?? 0} years
                                    </p>

                                    <p>
                                        <strong>Consultation Fee:</strong>{" "}
                                        ₹{doctor.consultation_fee ?? 0}
                                    </p>

                                    <p>
                                        <strong>Available Days:</strong>{" "}
                                        {doctor.available_days || "Not specified"}
                                    </p>

                                    <p>
                                        <strong>Available Time:</strong>{" "}
                                        {doctor.available_time || "Not specified"}
                                    </p>

                                </div>

                                <div className="doctor-card-actions">

                                    <button
                                        className="edit-doctor-btn"
                                        onClick={() => handleEdit(doctor)}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="delete-doctor-btn"
                                        onClick={() => handleDelete(doctor.id)}
                                        disabled={deletingId === doctor.id}
                                    >
                                        {deletingId === doctor.id
                                            ? "Deleting..."
                                            : "Delete"}
                                    </button>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </div>

        </div>

    );

}

export default AdminDoctors;
