import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, logout } from "../api/authApi"; // 🔹 usamos la función oficial
import ReviewPanel from "../components/docente/ReviewPanel";
import CreateVisit from "../components/docente/CreateVisit";
import WelcomePanel from "../components/docente/WelcomePanel";
import logoInacap from "../assets/logo-ina.png";

export default function TeacherDashboard() {
    const [active, setActive] = useState("welcome");
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    // 🔹 Cargar usuario desde localStorage (coherente con ProtectedRoute)
    useEffect(() => {
    const fetchUser = async () => {
        try {
        const userData = await getCurrentUser();
        setUser(userData);
        } catch (err) {
        console.error("❌ Error cargando usuario docente:", err);
        logout();
        }
    };
    fetchUser();
    }, []);

    if (!user) {
        return (
        <div className="flex h-screen items-center justify-center text-white">
            Cargando panel docente...
        </div>
        );
    }

    const handleLogout = () => logout(); // 🔹 logout oficial

    // 🔹 Acciones principales del panel docente
    const quickActions = [
        {
            key: "welcome",
            icon: "👋",
            title: "Panel de Bienvenida",
            desc: "Guía rápida para comenzar a usar la plataforma",
        },
        {
            key: "revisiones",
            icon: "📝",
            title: "Revisar Evidencias",
            desc: "Gestiona evidencias y deja comentarios",
        },
        {
            key: "crear",
            icon: "📍",
            title: "Crear Visita",
            desc: "Registra ubicaciones y geocercas",
        },
        {
            key: "secciones",
            icon: "📂",
            title: "Secciones",
            desc: "Ver las secciones asignadas",
        },
    ];

    // 🔹 Agrega opción de Vinculo con el Medio solo si tiene el rol
    if (user?.roles?.includes("vcm")) {
        quickActions.push({
            key: "vcm",
            icon: "🌐",
            title: "Vínculo con el Medio",
            desc: "Exporta reportes y evidencias por carrera o sección",
        });
    }

    return (
        <div className="min-h-screen flex flex-col justify-between bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-[#0b0c10] text-white">
            <main className="flex-1 p-8 overflow-auto">
                <motion.div
                    className="max-w-6xl mx-auto space-y-10"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                >
                    <Header user={user} handleLogout={handleLogout} />

                    <motion.div
                        className="flex flex-wrap justify-center gap-6"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        {quickActions.map(({ key, icon, title, desc }) => (
                            <GlassCard
                                key={key}
                                onClick={() =>
                                    key === "secciones"
                                        ? navigate("/sections")
                                        : key === "vcm"
                                            ? navigate("/vcm-dashboard")
                                            : setActive(key)
                                }
                                active={active === key}
                                className="flex-none w-[300px] h-[180px] flex flex-col justify-center"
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

                    <GlassCard disableHover={true}>
                        {active === "welcome" && <WelcomePanel />}
                        {active === "revisiones" && <ReviewPanel />}
                        {active === "crear" && <CreateVisit />}
                        {active === "secciones" && (
                            <div className="text-gray-300 italic text-center sm:text-left py-6">
                                Listado de carreras y secciones (pendiente de integración)
                            </div>
                        )}
                    </GlassCard>
                </motion.div>
            </main>

            <Footer />
        </div>
    );
}

function Header({ user, handleLogout }) {
    return (
        <header className="flex flex-col sm:flex-row items-center justify-between mb-10 max-w-6xl mx-auto gap-4 sm:gap-0">
            <div>
                <h1 className="text-4xl font-extrabold tracking-tight drop-shadow-lg">
                    Panel Docente
                </h1>
                <p className="text-blue-300 mt-2 font-medium">
                    Bienvenido, <span className="font-semibold text-blue-200">{user?.username}</span>.
                    Gestiona revisiones, visitas y secciones.
                </p>
            </div>
            <div className="flex gap-3">
                <Button onClick={handleLogout} color="red">Cerrar Sesión</Button>
            </div>
        </header>
    );
}

function GlassCard({ children, onClick, active, disableHover }) {
    return (
        <motion.div
            onClick={onClick}
            className={`p-6 sm:p-8 rounded-2xl backdrop-blur-md border transition-all duration-300 ${
                active
                    ? "bg-white/10 border-blue-400/60 shadow-lg shadow-blue-400/40"
                    : "bg-white/5 border-white/20 shadow-md hover:bg-white/10"
            } text-white cursor-pointer ${disableHover ? "" : "hover:shadow-xl hover:scale-[1.02]"}`}
            whileHover={disableHover ? undefined : { scale: 1.02 }}
            transition={{ type: "spring", stiffness: 180, damping: 15 }}
        >
            {children}
        </motion.div>
    );
}

function Button({ onClick, color = "blue", children }) {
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
    return (
        <footer className="w-full py-6 px-8 border-t border-white/10 mt-auto relative">
            <div className="max-w-6xl mx-auto relative flex items-center">
                <p className="absolute left-1/2 transform -translate-x-1/2 text-gray-400 text-sm text-center">
                    © {new Date().getFullYear()} INACAP — Plataforma GeoInsight
                </p>
            <img
            src={logoInacap}
            alt="INACAP Logo"
            className="ml-auto w-40 sm:w-40 object-contain"
            style={{ opacity: 1, filter: "brightness(1.1) contrast(1.1)" }}
            />
            </div>
        </footer>
    );
}
