// src/screens/vcmDashboard.jsx
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";

export default function VCMMainDashboard() {
    const [secciones, setSecciones] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchSecciones = async () => {
        try {
            const { data } = await apiClient.get("/sections/");
            setSecciones(data);
        } catch (error) {
            console.error("Error al cargar secciones:", error);
        } finally {
            setLoading(false);
        }
        };
        fetchSecciones();
    }, []);

    const handleLogoutOrDocente = () => {
        // Puedes cambiar "/docente-dashboard" por la ruta real de docente
        const confirmAction = window.confirm("¿Deseas volver al apartado de docente? Si cancelas, cerrarás sesión.");
        if (confirmAction) {
        navigate("/docente-dashboard");
        } else {
        // Cerrar sesión: limpiar tokens o estado global según tu implementación
        localStorage.clear();
        localStorage.removeItem("token");
        navigate("/login");
        }
    };

    if (loading)
        return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
            Cargando secciones...
        </div>
        );

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white p-8">
        <div className="max-w-6xl mx-auto">
            {/* Encabezado con botón */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-8">
            <div>
                <h2 className="text-3xl font-bold text-blue-300 mb-2">Panel Supervisor VcM</h2>
                <p className="text-gray-400">
                Selecciona una sección para revisar evidencias y exportar información.
                </p>
            </div>
            <button
                onClick={handleLogoutOrDocente}
                className="mt-4 sm:mt-0 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-medium"
            >
                🔒 Volver a Docente / Cerrar sesión
            </button>
            </div>

            {secciones.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {secciones.map((s) => (
                <motion.div
                    key={s.id}
                    whileHover={{ scale: 1.03 }}
                    className="bg-white/10 border border-blue-400/30 rounded-xl p-5 shadow-lg cursor-pointer hover:shadow-blue-400/30 transition"
                    onClick={() => navigate(`/vcm/seccion/${s.id}`)}
                >
                    <h4 className="text-xl font-semibold text-blue-300 mb-1">
                    {s.course?.career || "Sin carrera"}
                    </h4>
                    <p className="text-gray-300 mb-2">{s.course?.nombre || "Sin curso"}</p>
                    <p className="text-gray-400 mb-4">Sección {s.nombre}</p>
                    <button className="w-full bg-blue-600 hover:bg-blue-700 py-2 rounded-lg font-medium">
                    Ver Detalle
                    </button>
                </motion.div>
                ))}
            </div>
            ) : (
            <div className="bg-yellow-100 text-yellow-800 p-4 rounded-lg text-center">
                No hay secciones disponibles.
            </div>
            )}
        </div>
        </div>
    );
}
