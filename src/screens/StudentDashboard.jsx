import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import apiClient from "../api/apiClient";

export default function StudentDashboard() {
    const navigate = useNavigate();
    const location = useLocation();
    const sectionFromState = location.state?.section ?? null;

    const [user, setUser] = useState(null);
    const [section, setSection] = useState(sectionFromState);
    const [group, setGroup] = useState(null);
    const [visits, setVisits] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const { data: userData } = await apiClient.get("/users/me/");
                setUser(userData);

                let sectionData = sectionFromState;
                if (!sectionFromState) {
                    const sectionId = location.state?.sectionId;
                    if (sectionId) {
                        const { data } = await apiClient.get(`/sections/${sectionId}/`);
                        sectionData = data;
                        setSection(sectionData);
                    }
                }

                if (sectionData) {
                    const { data } = await apiClient.get(
                        `/groups/?student=${userData.id}&section=${sectionData.id}`
                    );
                    setGroup(data?.[0] ?? null);
                }

                if (sectionData) {
                    const { data } = await apiClient.get(`/visits/?section=${sectionData.id}`);
                    setVisits(data);
                }

            } catch (err) {
                console.error("Error al cargar los datos:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [sectionFromState, location.state]);

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        navigate("/login");
    };

    if (loading) return <LoadingScreen message="Cargando información..." />;
    if (!section) return <LoadingScreen message="Sección no encontrada." />;

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-black text-white p-6 sm:p-10">
            <main className="flex-grow">
                <Header section={section} handleLogout={handleLogout} navigate={navigate} />

                <motion.div
                    className="max-w-6xl mx-auto space-y-10"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                >
                    <Welcome user={user} />
                    <GroupInfo group={group} userId={user?.id} />
                    <VisitsSection visits={visits} user={user} section={section} navigate={navigate} />
                    <EvidenceSection evidences={group?.evidences ?? []} />
                    <ReviewSection reviews={group?.reviews ?? []} />
                </motion.div>
            </main>

            <Footer />
        </div>
    );
}

function Header({ section, handleLogout, navigate }) {
    return (
        <header className="flex flex-col sm:flex-row items-center justify-between mb-10 max-w-6xl mx-auto gap-4 sm:gap-0">
            <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                    {section.course?.nombre ?? "Asignatura"}
                </h1>
                <p className="text-blue-300 mt-1 font-medium">
                    Sección: {section.nombre}
                </p>
            </div>
            <div className="flex gap-3">
                <Button onClick={() => navigate("/inicio")} color="blue">Volver a Secciones</Button>
                <Button onClick={handleLogout} color="red">Cerrar Sesión</Button>
            </div>
        </header>
    );
}

function Welcome({ user }) {
    return (
        <motion.div
            className="text-center mb-6"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <div className="text-5xl mb-2 animate-bounce">👋</div>
            <h2 className="text-2xl sm:text-3xl font-semibold">
                Bienvenido a <span className="text-blue-400 font-bold">GeoInsight</span>,{" "}
                {user?.full_name ?? user?.username ?? "Estudiante"}
            </h2>
        </motion.div>
    );
}

function GroupInfo({ group, userId }) {
    if (!group)
        return <Alert color="yellow">⚠ No estás asignado a ningún grupo en esta sección.</Alert>;

    return (
        <GlassCard title="👥 Grupo y Compañeros" disableHover={true}>
            <p className="font-medium mb-2">Grupo: {group.nombre}</p>
            <p className="font-medium mb-2">Compañeros:</p>
            <ul className="list-disc list-inside space-y-1">
                {group.members
                    ?.filter((m) => m?.user?.id !== userId)
                    .map((member) => (
                        <li key={member?.id} className="px-2 py-1 bg-white/10 rounded-md">
                            {member?.user?.username}
                        </li>
                    ))}
            </ul>
        </GlassCard>
    );
}

function VisitsSection({ visits, user, section, navigate }) {
    return (
        <div className="mb-10">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold">📍 Visitas Disponibles</h2>

                <Button
                    color="green"
                    onClick={() =>
                        navigate("/upload-evidence", {
                            state: { studentId: user?.id, section },
                        })
                    }
                >
                    📸 Subir Evidencia
                </Button>
            </div>

            {visits.length === 0 ? (
                <EmptyMessage message="No hay visitas asignadas para esta sección." />
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visits.map((visit) => (
                        <GlassCard key={visit.id}>
                            <p className="font-semibold text-blue-300">{visit.nombre}</p>
                            <p className="text-gray-300 text-sm mt-1">
                                {visit.descripcion || "Sin descripción"}
                            </p>
                            <p className="text-sm text-gray-400 mt-2">
                                Coordenadas:{" "}
                                {visit.ubicacion?.coordinates
                                    ? `${visit.ubicacion.coordinates[1]}, ${visit.ubicacion.coordinates[0]}`
                                    : "No registradas"}
                            </p>
                        </GlassCard>
                    ))}
                </div>
            )}
        </div>
    );
}

function EvidenceSection({ evidences }) {
    return (
        <Section title="📸 Evidencias del Grupo">
            {evidences.map((ev) => (
                <GlassCard key={ev.id}>
                    <p className="font-semibold">ID: {ev.id}</p>
                    <p>Alumno: {ev.group_member?.user?.username ?? "-"}</p>
                    <p>Visita: {ev.visita?.nombre ?? "-"}</p>
                    <p>Foto de Evidencia:</p>
                    {ev.foto_url ? (
                        <img
                            src={ev.foto_url}
                            alt={`Evidencia ${ev.id}`}
                            className="mt-2 w-full max-w-xs aspect-square object-cover rounded-lg shadow-lg border border-white/20"
                        />
                    ) : (
                        <p>-</p>
                    )}
                    <p>Descripción: {ev.descripcion ?? "-"}</p>
                    <p>
                        Estado:{" "}
                        {ev.review
                            ? ev.review.validado
                                ? "✅ Aprobada"
                                : "❌ Rechazada"
                            : "⏳ Pendiente"}
                    </p>
                </GlassCard>
            ))}
        </Section>
    );
}


function ReviewSection({ reviews }) {
    return (
        <Section title="📝 Revisiones del Docente">
            {reviews.map((r) => (
                <GlassCard key={r.id}>
                    <p className="font-semibold">ID Evidencia: {r.evidencia?.id ?? "-"}</p>
                    <p>Docente: {r.docente?.username ?? "-"}</p>
                    <p>Validado: {r.validado ? "✅ Sí" : "❌ No"}</p>
                    <p>Comentarios: {r.comentarios ?? "-"}</p>
                    <p>
                        Fecha Revisión:{" "}
                        {r.fecha_revision
                            ? new Date(r.fecha_revision).toLocaleString()
                            : "-"}
                    </p>
                </GlassCard>
            ))}
        </Section>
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

function GlassCard({ title, children, disableHover }) {
    return (
        <motion.div
            className="p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/20 shadow-lg hover:shadow-2xl transition-all"
            {...(disableHover ? {} : { whileHover: { scale: 1.02 } })}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
        >
            {title && <h2 className="text-2xl font-semibold mb-4">{title}</h2>}
            {children}
        </motion.div>
    );
}

function Section({ title, children }) {
    const hasData = Array.isArray(children) ? children.length > 0 : !!children;

    return (
        <div className="mb-10">
            <h2 className="text-2xl font-semibold mb-4">{title}</h2>

            {hasData ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {children}
                </div>
            ) : (
                <EmptyMessage message={title.includes("Evidencias") ? "No se han subido evidencias aún." : "No hay revisiones aún."} />
            )}
        </div>
    );
}

function LoadingScreen({ message }) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-[#001F3F] to-[#000000]">
            <p className="text-white text-xl animate-pulse">{message}</p>
        </div>
    );
}

function Alert({ color = "yellow", children }) {
    const colors = {
        yellow: "bg-yellow-400/20 border-yellow-500 text-yellow-200",
        red: "bg-red-400/20 border-red-500 text-red-200",
        blue: "bg-blue-400/20 border-blue-500 text-blue-200",
    }[color];
    return (
        <div className={`p-4 rounded-lg border font-medium text-center ${colors}`}>
            {children}
        </div>
    );
}

function EmptyMessage({ message }) {
    return (
        <p className="text-gray-400 mt-4 text-center italic">{message}</p>
    );
}

function Footer() {
    return (
        <footer className="w-full py-6 px-8 border-t border-white/10 mt-auto">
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
