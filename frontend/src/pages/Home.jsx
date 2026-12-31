
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
    Search,
    Users,
    CalendarCheck,
    Clock,
    HeartPulse,
    Brain,
    Bone,
    Baby,
    ArrowRight,
    ShieldCheck
} from "lucide-react";

import API from "../services/api";
import "./Home.css";

function Home() {
    const [doctors, setDoctors] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    // Fetch doctors from backend
    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const response = await API.get("/doctors");
                setDoctors(response.data);
            } catch (err) {
                console.error("Error fetching doctors:", err);
                setError("Unable to load doctors. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        fetchDoctors();
    }, []);

    // Filter featured doctors based on search
    const filteredDoctors = doctors.filter((doctor) => {
        const doctorName = String(doctor.name || "").toLowerCase();
        const specialization = String(
            doctor.specialization || ""
        ).toLowerCase();

        const searchValue = search.toLowerCase();

        return (
            doctorName.includes(searchValue) ||
            specialization.includes(searchValue)
        );
    });

    // Specializations
    const specializations = [
        { name: "Cardiology", icon: HeartPulse },
        { name: "Neurology", icon: Brain },
        { name: "Orthopedics", icon: Bone },
        { name: "Pediatrics", icon: Baby }
    ];

    // Navigate to doctors page
    const handleFindDoctors = () => {
        navigate("/doctors");
    };

    return (
        <div className="home-page">

            {/* HERO SECTION */}
            <section className="hero">

                <div className="hero-content">

                    <span className="hero-tag">
                        YOUR HEALTH, OUR PRIORITY
                    </span>

                    <h1>
                        Healthcare made simple and accessible.
                    </h1>

                    <p>
                        Find experienced doctors, explore medical
                        specializations and book your appointments
                        conveniently with MediSlot.
                    </p>

                    {/* Search bar */}
                    <div className="search-box">

                        <Search size={22} />

                        <input
                            type="text"
                            placeholder="Search doctors or specializations..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    handleFindDoctors();
                                }
                            }}
                            aria-label="Search doctors or specializations"
                        />

                        <button
                            type="button"
                            onClick={handleFindDoctors}
                        >
                            Find Doctors
                        </button>

                    </div>

                    <div className="hero-trust">
                        <ShieldCheck size={19} />
                        <span>
                            Simple booking. Better healthcare.
                        </span>
                    </div>

                </div>

                <div className="hero-image">

                    <img
                        src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=800"
                        alt="Professional healthcare doctor"
                    />

                </div>

            </section>


            {/* BENEFITS SECTION */}
            <section className="benefits-section">

                <div className="section-heading">

                    <span>WHY CHOOSE MEDISLOT?</span>

                    <h2>Healthcare at your convenience</h2>

                    <p>
                        We make finding and booking doctors easier.
                    </p>

                </div>

                <div className="benefits-grid">

                    <div className="benefit-card">
                        <Users size={32} />

                        <h3>Experienced Doctors</h3>

                        <p>
                            Explore doctors across different
                            medical specializations.
                        </p>
                    </div>

                    <div className="benefit-card">
                        <CalendarCheck size={32} />

                        <h3>Easy Appointments</h3>

                        <p>
                            Book appointments through a simple
                            online process.
                        </p>
                    </div>

                    <div className="benefit-card">
                        <Clock size={32} />

                        <h3>Save Your Time</h3>

                        <p>
                            Avoid unnecessary waiting and
                            manage your appointments easily.
                        </p>
                    </div>

                </div>

            </section>


            {/* SPECIALIZATIONS SECTION */}
            <section className="specializations-section">

                <div className="section-heading">

                    <span>OUR SPECIALIZATIONS</span>

                    <h2>Find care for your needs</h2>

                    <p>
                        Explore some of our popular medical departments.
                    </p>

                </div>

                <div className="specializations-grid">

                    {specializations.map((item) => {

                        const Icon = item.icon;

                        return (
                            <button
                                type="button"
                                className="specialization-card"
                                key={item.name}
                                onClick={() => navigate("/doctors")}
                                aria-label={`Explore ${item.name} doctors`}
                            >

                                <Icon size={35} />

                                <h3>{item.name}</h3>

                                <ArrowRight size={20} />

                            </button>
                        );

                    })}

                </div>

            </section>


            {/* FEATURED DOCTORS SECTION */}
            <section className="featured-section">

                <div className="section-heading">

                    <span>MEET OUR SPECIALISTS</span>

                    <h2>Our Featured Doctors</h2>

                    <p>
                        Connect with experienced medical professionals.
                    </p>

                </div>

                {loading && (
                    <p className="status-message">
                        Loading doctors...
                    </p>
                )}

                {error && (
                    <p className="error-message">
                        {error}
                    </p>
                )}

                {!loading && !error && (

                    <div className="doctors-grid">

                        {filteredDoctors.length > 0 ? (

                            filteredDoctors.slice(0, 4).map((doctor) => (

                                <div
                                    className="doctor-card"
                                    key={doctor.id}
                                >

                                    <div className="doctor-avatar">
                                        <Users size={45} />
                                    </div>

                                    <h3>{doctor.name}</h3>

                                    <p className="doctor-specialization">
                                        {doctor.specialization}
                                    </p>

                                    <p>
                                        {doctor.experience} years experience
                                    </p>

                                    <h4>
                                        Consultation Fee: ₹
                                        {doctor.consultation_fee}
                                    </h4>

                                    <button
                                        type="button"
                                        onClick={handleFindDoctors}
                                    >
                                        View Details
                                        <ArrowRight size={16} />
                                    </button>

                                </div>

                            ))

                        ) : (

                            <p className="status-message">
                                No doctors found.
                            </p>

                        )}

                    </div>

                )}

                <div className="view-all">

                    <button
                        type="button"
                        onClick={handleFindDoctors}
                    >
                        View All Doctors
                        <ArrowRight size={18} />
                    </button>

                </div>

            </section>


            {/* FOOTER */}
            <footer className="home-footer">

                <div className="footer-content">

                    <div className="footer-about">

                        <h2>MediSlot</h2>

                        <p>
                            Making healthcare accessible, simple
                            and convenient for everyone.
                        </p>

                    </div>

                    <div className="footer-links">

                        <h3>Quick Links</h3>

                        <Link to="/">Home</Link>

                        <Link to="/doctors">
                            Find Doctors
                        </Link>

                        <Link to="/login">
                            Login
                        </Link>

                    </div>

                    <div className="footer-contact">

                        <h3>Contact</h3>

                        <p>Email: support@medislot.com</p>

                        <p>Phone: +91 9876543210</p>

                    </div>

                </div>

                <div className="footer-bottom">
                    © 2026 MediSlot. All rights reserved.
                </div>

            </footer>

        </div>
    );
}

export default Home;
