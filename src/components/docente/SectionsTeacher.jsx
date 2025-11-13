import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import apiClient from "../../api/apiClient";

export default function SectionsTeacher() {
    const [sections, setSections] = useState([]);
    const [careers, setCareers] = useState([]);
    const [selectedCareer, setSelectedCareer] = useState("");
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
    const loadData = async () => {
        try {
        const { data: sectionsData } = await apiClient.get("sections/teacher/");
        setSections(sectionsData);

        const { data: careersData } = await apiClient.get("careers/");
        setCareers(careersData);
        } catch (err) {
        console.error("Error cargando datos:", err);
        alert("❌ No se pudieron cargar las secciones del docente.");
        } finally {
        setLoading(false);
        }
    };
    loadData();
    }, []);


    // 🔹 Arreglo del filtro
    const filteredSections = selectedCareer
        ? sections.filter((s) => {
            // Puede ser string (nombre) o número (id)
            const sectionCareer = s.course?.career;
            const selected = selectedCareer.trim();
            // Si career es string (nombre)
            if (typeof sectionCareer === "string") {
                return sectionCareer === selected;
            }
            // Si career es objeto con id
            if (sectionCareer && sectionCareer.id) {
                return sectionCareer.id === parseInt(selected);
            }
            return false;
        })
        : sections;

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-[#0b0c10] text-white flex flex-col">
            {/* 🔹 Header */}
            <motion.header
                initial={{ opacity: 0, y: -40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="w-full border-b border-white/10 bg-white/5 backdrop-blur-md py-6 shadow-md"
            >
                <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 px-6">
                    <h1 className="text-4xl font-extrabold tracking-tight text-blue-100 drop-shadow-md">
                        Mis Secciones
                    </h1>
                    <button
                        onClick={() => navigate("/inicio")}
                        className="bg-blue-600 hover:bg-blue-800 text-white px-5 py-2.5 rounded-xl font-semibold shadow-md hover:shadow-blue-500/40 transition-all duration-200"
                    >
                        ← Volver al Panel
                    </button>
                </div>
            </motion.header>

            {/* 🔹 Contenido principal */}
            <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-10">
                {/* Filtro */}
                <div className="flex justify-center mb-10">
                    <div className="relative w-full max-w-xs">
                        <select
                            value={selectedCareer}
                            onChange={(e) => setSelectedCareer(e.target.value)}
                            className="w-full appearance-none bg-white/10 border border-blue-400/40 text-white/80 rounded-xl px-4 py-3 font-medium shadow-inner 
                                    focus:outline-none focus:ring-2 focus:ring-blue-400 backdrop-blur-md transition-all 
                                    [&>option]:bg-[#1e293b]/90 [&>option]:text-white [&>option]:font-medium [&>option]:p-2"
                        >
                            <option value="">Todas las carreras</option>
                            {careers.map((career) => (
                                <option key={career.id} value={career.nombre}>
                                    {career.nombre}
                                </option>
                            ))}
                        </select>

                        {/* 🔹 Icono de flecha */}
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-5 h-5 text-blue-300 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </div>


                {/* Secciones */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8 }}
                    className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
                >
                    {loading ? (
                        <p className="text-center text-gray-300 italic col-span-full">
                            Cargando secciones...
                        </p>
                    ) : filteredSections.length === 0 ? (
                        <p className="text-center text-gray-400 italic col-span-full">
                            No tienes secciones asignadas en esta carrera.
                        </p>
                    ) : (
                        filteredSections.map((section) => (
                            <motion.div
                                key={section.id}
                                whileHover={{ scale: 1.04 }}
                                transition={{
                                    type: "spring",
                                    stiffness: 180,
                                    damping: 12,
                                }}
                                className="bg-white/10 border border-blue-400/40 rounded-2xl backdrop-blur-md shadow-lg hover:shadow-blue-500/30 hover:bg-white/15 transition-all p-6 flex flex-col justify-between"
                            >
                                <div>
                                    <h2 className="text-2xl font-bold text-blue-200 mb-1">
                                        {section.nombre}
                                    </h2>
                                    <p className="text-blue-100 text-sm mb-3">
                                        {section.course?.nombre || "Sin curso"}
                                    </p>

                                    <p className="text-gray-300 text-sm mb-2 leading-relaxed">
                                        <strong className="text-blue-300">Carrera:</strong>{" "}
                                        {section.course?.career || "Sin carrera"}
                                    </p>

                                    <p className="text-gray-300 text-sm mb-5 leading-relaxed">
                                        <strong className="text-blue-300">Alumnos:</strong>{" "}
                                        {section.students?.length ?? 0}
                                    </p>
                                </div>

                                <button
                                    onClick={() => navigate(`/sections/${section.id}`)}
                                    className="mt-auto bg-blue-600 hover:bg-blue-800 text-white px-4 py-2 rounded-lg font-semibold shadow-md hover:shadow-blue-500/40 transition-transform hover:scale-105"
                                >
                                    Ver Detalles
                                </button>
                            </motion.div>
                        ))
                    )}
                </motion.div>
            </main>

            {/* 🔹 Footer igual al del TeacherDashboard */}
            <footer className="w-full py-6 px-8 border-t border-white/10 mt-auto relative bg-white/5 backdrop-blur-md">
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
        </div>
    );
}
