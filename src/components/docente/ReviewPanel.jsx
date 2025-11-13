import { useState, useEffect } from "react";
import ReviewPending from "./ReviewPending";
import ReviewHistory from "./ReviewHistory";
import apiClient from "../../api/apiClient";
import { logout } from "../../api/authApi";

export default function ReviewPanel() {
    const [tab, setTab] = useState("pendientes");
    const [filters, setFilters] = useState({
        career: "",
        section: "",
        visit: "",
    });

    const [careers, setCareers] = useState([]);
    const [sections, setSections] = useState([]);
    const [visits, setVisits] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadFilters = async () => {
        try {
            // 🚫 QUITAMOS refreshToken(), el apiClient ya lo hace solo si vence el access token
            const [careerRes, sectionRes, visitRes] = await Promise.all([
            apiClient.get("careers/"),
            apiClient.get("sections/"),
            apiClient.get("visits/"),
            ]);

            setCareers(careerRes.data || []);
            setSections(sectionRes.data || []);
            setVisits(visitRes.data || []);
        } catch (err) {
            console.error("❌ Error cargando opciones de filtro:", err);
            // 🔹 Si es 401 o sin token válido, cerrar sesión
            if (err?.response?.status === 401) {
                console.warn("⚠️ Token expirado o inválido, reintentando actualización...");
            }
        } finally {
            setLoading(false);
        }
        };

        loadFilters();
    }, []);

    const handleFilterChange = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    if (loading) {
        return (
        <div className="text-center text-white py-10">Cargando filtros...</div>
        );
    }

    return (
        <div className="p-4">
        {/* Pestañas */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="flex gap-2">
            <button
                onClick={() => setTab("pendientes")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md ${
                tab === "pendientes"
                    ? "bg-blue-600 text-white shadow-blue-500/40"
                    : "bg-white/10 text-white/80 border border-white/20 hover:bg-white/20"
                }`}
            >
                🕓 Revisión Pendiente
            </button>
            <button
                onClick={() => setTab("historial")}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-md ${
                tab === "historial"
                    ? "bg-blue-600 text-white shadow-blue-500/40"
                    : "bg-white/10 text-white/80 border border-white/20 hover:bg-white/20"
                }`}
            >
                📜 Historial de Revisiones
            </button>
            </div>

            {/* Filtros */}
            <div className="flex flex-wrap gap-3">
            {/* Carrera */}
            <select
                value={filters.career}
                onChange={(e) => handleFilterChange("career", e.target.value)}
                className="appearance-none bg-white/10 border border-white/20 text-white/80 rounded-lg px-4 py-2 pr-8 font-medium shadow-inner
                    focus:outline-none focus:ring-2 focus:ring-blue-400 backdrop-blur-md transition-all
                    [&>option]:bg-[#1e293b]/90 [&>option]:text-white [&>option]:font-medium"
            >
                <option value="">Todas las Carreras</option>
                {careers.map((c) => (
                <option key={c.id} value={c.id}>
                    {c.nombre || c.name}
                </option>
                ))}
            </select>

            {/* Sección */}
            <select
                value={filters.section}
                onChange={(e) => handleFilterChange("section", e.target.value)}
                className="appearance-none bg-white/10 border border-white/20 text-white/80 rounded-lg px-4 py-2 pr-8 font-medium shadow-inner
                    focus:outline-none focus:ring-2 focus:ring-blue-400 backdrop-blur-md transition-all
                    [&>option]:bg-[#1e293b]/90 [&>option]:text-white [&>option]:font-medium"
            >
                <option value="">Todas las Secciones</option>
                {sections.map((s) => (
                <option key={s.id} value={s.id}>
                    {s.nombre || s.name}
                </option>
                ))}
            </select>

            {/* Visita */}
            <select
                value={filters.visit}
                onChange={(e) => handleFilterChange("visit", e.target.value)}
                className="appearance-none bg-white/10 border border-white/20 text-white/80 rounded-lg px-4 py-2 pr-8 font-medium shadow-inner
                    focus:outline-none focus:ring-2 focus:ring-blue-400 backdrop-blur-md transition-all
                    [&>option]:bg-[#1e293b]/90 [&>option]:text-white [&>option]:font-medium"
            >
                <option value="">Todas las Visitas</option>
                {visits.map((v) => (
                <option key={v.id} value={v.id}>
                    {v.nombre || v.name || `Visita #${v.id}`}
                </option>
                ))}
            </select>
            </div>
        </div>

        {tab === "pendientes" ? (
            <ReviewPending filters={filters} />
        ) : (
            <ReviewHistory filters={filters} />
        )}
        </div>
    );
}
