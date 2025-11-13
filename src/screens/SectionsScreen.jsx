// src/screens/SectionsScreen.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import apiClient from "../api/apiClient";

export default function SectionsScreen() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [sections, setSections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const containerVariants = {
        hidden: { opacity: 0, y: 50 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { staggerChildren: 0.1 },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, x: -20 },
        visible: { opacity: 1, x: 0 },
    };

    const cardTransition = { type: "spring", stiffness: 100, damping: 15 };

    // 🔹 Carga usuario y secciones al inicio
    useEffect(() => {
        const fetchData = async () => {
            try {
                const userRes = await apiClient.get("/users/me/");
                setUser(userRes.data);

                const sectionsRes = await apiClient.get("/sections/");
                setSections(sectionsRes.data);
            } catch (err) {
                console.error("Error cargando datos:", err);
                setError("No se pudieron cargar los datos del estudiante.");
                if (err.response?.status === 401) {
                    localStorage.removeItem("access_token");
                    localStorage.removeItem("refresh_token");
                    navigate("/login");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [navigate]);

    const handleSelectSection = (section) => {
        navigate("/student-dashboard", { state: { section } });
    };

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        navigate("/login");
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-black">
                <p className="text-white text-xl animate-pulse">
                    Cargando información...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-black">
                <p className="text-red-400 text-xl">{error}</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-black text-white p-6 sm:p-10">
            <main className="flex-grow">
                <header className="flex justify-between items-center mb-10 max-w-5xl mx-auto">
                    <div>
                        <h1 className="text-4xl sm:text-5xl font-extrabold text-white drop-shadow-lg">
                            📘 Información del Estudiante
                        </h1>
                        {user && (
                            <p className="text-blue-100 text-lg font-medium mt-1">
                                Bienvenido,{" "}
                                <span className="text-white font-bold">
                                    {user.username}
                                </span>
                            </p>
                        )}
                    </div>
                    <button
                        onClick={handleLogout}
                        className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-semibold"
                    >
                        Cerrar Sesión
                    </button>
                </header>

                <motion.div
                    className="max-w-5xl mx-auto bg-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20"
                    initial="hidden"
                    animate="visible"
                    variants={containerVariants}
                    transition={cardTransition}
                >
                    <motion.div variants={itemVariants} className="mb-10">
                        <h2 className="text-3xl font-semibold mb-4 border-b border-white/30 pb-2">
                            🧍 Datos del Estudiante
                        </h2>
                        <div className="grid sm:grid-cols-2 gap-4 text-lg">
                            <p>
                                <strong>Nombre de usuario:</strong>{" "}
                                <span className="text-blue-300">
                                    {user?.username}
                                </span>
                            </p>
                            <p>
                                <strong>Email:</strong>{" "}
                                <span className="text-blue-300">
                                    {user?.email}
                                </span>
                            </p>
                            <p>
                                <strong>Carrera:</strong>{" "}
                                <span className="text-blue-300">
                                    {user?.career?.nombre ||
                                        user?.career ||
                                        "No disponible"}
                                </span>
                            </p>
                            <p>
                                <strong>Semestre:</strong>{" "}
                                <span className="text-blue-300">
                                    {user?.semester?.nombre ||
                                        user?.semester ||
                                        "No disponible"}
                                </span>
                            </p>
                        </div>
                    </motion.div>

                    <motion.div variants={itemVariants}>
                        <h2 className="text-3xl font-semibold mb-4 border-b border-white/30 pb-2">
                            🏫 Secciones Asignadas
                        </h2>
                        {sections.length === 0 ? (
                            <p className="text-gray-300 text-lg mt-4">
                                No tienes secciones asignadas.
                            </p>
                        ) : (
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {sections.map((section) => (
                                    <motion.button
                                        key={section.id}
                                        onClick={() => handleSelectSection(section)}
                                        className="bg-white/10 hover:bg-white/20 transition-all rounded-2xl p-5 shadow-xl border border-white/10 text-left"
                                        whileHover={{
                                            scale: 1.04,
                                            boxShadow:
                                                "0 0 15px rgba(53,92,125,0.7)",
                                        }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        <h3 className="text-xl font-bold mb-2 text-blue-200">
                                            {section.course?.nombre ||
                                                "Curso sin nombre"}
                                        </h3>
                                        <p>
                                            <strong>Sección:</strong>{" "}
                                            {section.nombre}
                                        </p>
                                        {section.course?.career && (
                                            <p className="text-sm text-gray-300 mt-1">
                                                <strong>Carrera:</strong>{" "}
                                                {section.course.career}
                                            </p>
                                        )}
                                    </motion.button>
                                ))}
                            </div>
                        )}
                    </motion.div>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
}

function Footer() {
    return (
        <footer className="w-full py-6 px-8 border-t border-white/10 mt-16">
            <div className="max-w-6xl mx-auto relative flex items-center">
                <p className="absolute left-1/2 transform -translate-x-1/2 text-gray-400 text-sm text-center">
                    © {new Date().getFullYear()} INACAP — Plataforma GeoInsight
                </p>
                <img
                    src="/src/assets/logo-ina.png"
                    alt="INACAP Logo"
                    className="ml-auto w-40 sm:w-40 object-contain"
                    style={{ opacity: 1, filter: "brightness(1.1) contrast(1.1)" }}
                />
            </div>
        </footer>
    );
}
