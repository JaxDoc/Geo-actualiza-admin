// src/screens/AdminDashboard.jsx (o admin/AdminDashboard.jsx)

import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
// No necesitamos 'active' ni componentes dinámicos como ReviewPanel/CreateVisit 
// porque navegaremos a rutas separadas (ej: /admin/years)

// Importa los componentes auxiliares (Header, GlassCard, Button, Footer)
// Los puedes dejar en este archivo, o moverlos a un archivo 'Utils.jsx' o similar
// Para simplificar, asumiremos que están copiados abajo (como en tu ejemplo de Docente)

export default function AdminDashboard({ user }) {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        navigate("/login");
    };

    // --- ACCIONES DE ADMINISTRACIÓN ---
    // Estas acciones mapean directamente a tus Modelos de Django
    const adminActions = [
        {
            key: "users",
            icon: "👥",
            title: "Gestión de Usuarios",
            desc: "Creación y administración de todos los perfiles y roles.",
            to: "/admin/users" 
        },
        {
            key: "years",
            icon: "📅",
            title: "Gestión de Años",
            desc: "Crear, editar y listar años académicos (Ej: 2025).",
            to: "/admin/years"
        },
        {
            key: "semesters",
            icon: "📚",
            title: "Gestión de Semestres",
            desc: "Administrar semestres asociados a los años académicos.",
            to: "/admin/semesters"
        },
        {
            key: "careers",
            icon: "🏛️",
            title: "Gestión de Carreras",
            desc: "Creación y edición de programas académicos.",
            to: "/admin/careers"
        },
        {
            key: "courses",
            icon: "📖",
            title: "Gestión de Cursos",
            desc: "Administración de asignaturas por carrera/semestre.",
            to: "/admin/courses"
        },
        {
            key: "sections",
            icon: "🏷️",
            title: "Gestión de Secciones",
            desc: "Asignación de docentes, cursos y grupos.",
            to: "/admin/sections"
        },
        {
            key: "visits",
            icon: "📍",
            title: "Revisión Global de Visitas",
            desc: "Ver todas las visitas y su geolocalización.",
            to: "/admin/visitas-global"
        },
    ];

    const handleCardClick = (to) => {
        navigate(to);
    };

    return (
        <div className="min-h-screen flex flex-col justify-between bg-gradient-to-br from-[#1e3a8a] via-[#172554] to-[#0f172a] text-white">
            <main className="flex-1 p-8 overflow-auto">
                <motion.div
                    className="max-w-6xl mx-auto space-y-10"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                >
                    {/* Header */}
                    <HeaderAdmin user={user} handleLogout={handleLogout} />

                    {/* Quick Actions Grid */}
                    <motion.div
                        className="flex flex-wrap justify-center gap-6"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        {adminActions.map(({ key, icon, title, desc, to }) => (
                            <GlassCard
                                key={key}
                                onClick={() => handleCardClick(to)}
                                // Usamos el GlassCard del Docente, pero lo modificamos para que no tenga estado activo (active)
                                className="flex-none w-[300px]"
                            >
                                <div className="flex items-center gap-5">
                                    <div className="text-5xl">{icon}</div>
                                    <div>
                                        <p className="text-lg font-semibold">{title}</p>
                                        <p className="text-gray-300 text-sm leading-tight">{desc}</p>
                                    </div>
                                </div>
                            </GlassCard>
                        ))}
                    </motion.div>
                </motion.div>
            </main>

            {/* Footer */}
            <Footer />
        </div>
    );
}

// --------------------------------------------------------------------------------
// Componentes Auxiliares (Copia y adapta el Header del Docente)
// --------------------------------------------------------------------------------

function HeaderAdmin({ user, handleLogout }) {
    return (
        <header className="flex flex-col sm:flex-row items-center justify-between mb-10 max-w-6xl mx-auto gap-4 sm:gap-0">
            <div>
                <h1 className="text-4xl font-extrabold tracking-tight drop-shadow-lg text-blue-300">
                    Panel de Administración / FG
                </h1>
                <p className="text-blue-200 mt-2 font-medium">
                    Bienvenido, <span className="font-semibold text-white">{user?.username}</span>.
                    Gestión total de la plataforma GeoInsight.
                </p>
            </div>

            <div className="flex gap-3">
                <Button onClick={handleLogout} color="red">Cerrar Sesión</Button>
            </div>
        </header>
    );
}

// Copia las funciones GlassCard, Button y Footer de tu TeacherDashboard aquí.
// (O, idealmente, muévelas a un archivo de 'utilidades' para no duplicar código)

function GlassCard({ children, onClick, active, disableHover, className }) {
    // ... (Copia el código de GlassCard de tu TeacherDashboard aquí) ...
    // Nota: Eliminamos la lógica 'active' de este componente para el Admin Dashboard simple.
    return (
        <motion.div
            onClick={onClick}
            className={`p-6 sm:p-8 rounded-2xl backdrop-blur-md border transition-all duration-300 ${
                active
                    ? "bg-white/10 border-blue-400/60 shadow-lg shadow-blue-400/40"
                    : "bg-white/5 border-white/20 shadow-md hover:bg-white/10"
            } text-white cursor-pointer ${
                disableHover ? "" : "hover:shadow-xl hover:scale-[1.02]"
            } ${className}`}
            whileHover={disableHover ? undefined : { scale: 1.02 }}
            transition={{ type: "spring", stiffness: 180, damping: 15 }}
        >
            {children}
        </motion.div>
    );
}
function Button({ onClick, color = "blue", children }) {
    // ... (Copia el código de Button de tu TeacherDashboard aquí) ...
    const colorClasses =
        color === "red"
            ? "bg-red-600 hover:bg-red-700"
            : color === "green"
                ? "bg-green-600 hover:bg-green-700"
                : "bg-blue-600 hover:bg-blue-700";
    return (
        <button
            onClick={onClick}
            className={`${colorClasses} px-5 py-2 rounded-lg font-semibold transition-transform hover:scale-105`}
        >
            {children}
        </button>
    );
}
function Footer() {
    // ... (Copia el código de Footer de tu TeacherDashboard aquí) ...
    return (
        <footer className="w-full py-6 px-8 border-t border-white/10 mt-auto relative">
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