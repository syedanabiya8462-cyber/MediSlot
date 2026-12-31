
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Doctors from "./pages/Doctors";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyAppointments from "./pages/MyAppointments";
import PatientDashboard from "./pages/PatientDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminDoctors from "./pages/AdminDoctors";

function App() {

    return (
        <>
            <Navbar />

            <main>
                <Routes>

                    {/* Public Routes */}

                    <Route path="/" element={<Home />} />

                    <Route path="/doctors" element={<Doctors />} />

                    <Route path="/login" element={<Login />} />

                    <Route path="/register" element={<Register />} />


                    {/* Patient Routes */}

                    <Route
                        path="/patient-dashboard"
                        element={
                            <ProtectedRoute allowedRoles={["patient"]}>
                                <PatientDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/my-appointments"
                        element={
                            <ProtectedRoute allowedRoles={["patient"]}>
                                <MyAppointments />
                            </ProtectedRoute>
                        }
                    />


                    {/* Admin Routes */}

                    <Route
                        path="/admin"
                        element={
                            <ProtectedRoute allowedRoles={["admin"]}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/doctors"
                        element={
                            <ProtectedRoute allowedRoles={["admin"]}>
                                <AdminDoctors />
                            </ProtectedRoute>
                        }
                    />

                </Routes>
            </main>

        </>
    );
}

export default App;
