// src/components/vcm/SectionDetail.jsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { saveAs } from "file-saver";
import apiClient from "../../api/apiClient";

export default function SectionDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [section, setSection] = useState(null);
    const [groups, setGroups] = useState([]);
    const [evidences, setEvidences] = useState([]);
    const [visits, setVisits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [downloading, setDownloading] = useState(null);

    // 🔹 Cargar datos de la sección de manera segura
    useEffect(() => {
        const fetchData = async () => {
        setLoading(true);
        try {
            const sectionRes = await apiClient.get(`/sections/${id}/`);
            setSection(sectionRes.data);
        } catch (error) {
            console.error("No se pudo cargar la sección:", error);
            setSection(null);
        }

        try {
            const groupRes = await apiClient.get(`/groups/section/${id}/`);
            setGroups(groupRes.data || []);
        } catch (error) {
            console.warn("No se pudieron cargar los grupos:", error);
            setGroups([]);
        }

        try {
            const evidenceRes = await apiClient.get(`/evidences/?section=${encodeURIComponent(id)}`);
            setEvidences(evidenceRes.data || []);
        } catch (error) {
            console.warn("No se pudieron cargar las evidencias:", error);
            setEvidences([]);
        }

        try {
            const visitRes = await apiClient.get(`/visits/?section=${encodeURIComponent(id)}`);
            setVisits(visitRes.data || []);
        } catch (error) {
            console.warn("No se pudieron cargar las visitas:", error);
            setVisits([]);
        }

        setLoading(false);
        };

        fetchData();
    }, [id]);

    // 🔹 Función de descarga (PDF, Excel, Imágenes)
    const handleDownload = async (type) => {
        if (!section) return;

        // 🔹 Ajusta las rutas según tus endpoints reales
        const endpoints = {
        pdf: `/api/secciones/${id}/pdf/`,
        excel: `/api/secciones/${id}/excel/`,
        imagenes: `/api/secciones/${id}/imagenes/`,
        };

        const filenames = {
        pdf: `REPORTE_${section.nombre || "seccion"}.pdf`,
        excel: `REPORTE_${section.nombre || "seccion"}.xlsx`,
        imagenes: `IMAGENES_${section.nombre || "seccion"}.zip`,
        };

        try {
        setDownloading(type);
        const response = await apiClient.get(endpoints[type], {
            responseType: "blob",
            withCredentials: true,
        });

        const blob = new Blob([response.data], { type: response.data.type });
        saveAs(blob, filenames[type]);
        } catch (error) {
        console.error(`Error descargando ${type}:`, error);
        if (error.response && error.response.status === 403) {
            alert("Tu sesión ha expirado. Por favor inicia sesión nuevamente.");
            navigate("/login");
        } else if (error.response && error.response.status === 404) {
            alert(`El archivo ${type.toUpperCase()} no está disponible.`);
        } else {
            alert(`No se pudo generar el archivo ${type.toUpperCase()}.`);
        }
        } finally {
        setDownloading(null);
        }
    };

    if (loading) {
        return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
            Cargando detalles de la sección...
        </div>
        );
    }

    if (!section) {
        return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
            Sección no encontrada o no tienes permisos.
        </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white p-8">
        <div className="max-w-6xl mx-auto">
            {/* Encabezado */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-blue-300">
                Sección: {section.nombre || "-"}
            </h2>
            {/* Botones de acción */}
            <div className="flex flex-wrap gap-2 mt-4 sm:mt-0">
                <button
                onClick={() => navigate("/vcm-dashboard")}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg"
                >
                ⬅️ Volver al Dashboard
                </button>
                <button
                onClick={() => handleDownload("pdf")}
                disabled={downloading === "pdf"}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg disabled:opacity-50"
                >
                {downloading === "pdf" ? "Descargando PDF..." : "📄 PDF"}
                </button>
                <button
                onClick={() => handleDownload("excel")}
                disabled={downloading === "excel"}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg disabled:opacity-50"
                >
                {downloading === "excel" ? "Descargando Excel..." : "📊 Excel"}
                </button>
                <button
                onClick={() => handleDownload("imagenes")}
                disabled={downloading === "imagenes"}
                className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 rounded-lg disabled:opacity-50"
                >
                {downloading === "imagenes" ? "Descargando Imágenes..." : "🖼️ Imágenes JPG"}
                </button>
            </div>
            </div>

            {/* Información general */}
            <div className="bg-white/10 p-4 rounded-xl mb-8">
            <p><strong>Curso:</strong> {section.course?.nombre || "-"}</p>
            <p><strong>Carrera:</strong> {section.course?.career || "-"}</p>
            <p><strong>Estudiantes:</strong> {section.students?.length || 0}</p>
            </div>

            {/* Grupos y Estudiantes */}
            <section className="mb-10">
            <h4 className="text-xl font-semibold text-blue-400 mb-4">Grupos y Estudiantes</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {groups.length > 0 ? groups.map((g) => (
                <div key={g.id} className="bg-white/10 border border-white/20 rounded-xl shadow-md overflow-hidden">
                    <div className="bg-blue-700 px-4 py-2 font-semibold">{g.nombre || "-"}</div>
                    <ul className="divide-y divide-white/10">
                    {g.members?.length > 0 ? g.members.map((m) => (
                        <li key={m.id} className="px-4 py-2 text-gray-200">{m.user?.username || "-"}</li>
                    )) : <li className="px-4 py-2 text-gray-400 italic">No hay integrantes.</li>}
                    </ul>
                </div>
                )) : <p className="text-gray-400">No hay grupos registrados.</p>}
            </div>
            </section>

            {/* Evidencias */}
            <section className="mb-10">
            <h4 className="text-xl font-semibold text-blue-400 mb-4">Evidencias Registradas</h4>
            <div className="overflow-x-auto rounded-xl shadow-lg border border-white/10">
                <table className="w-full text-sm text-left text-gray-300">
                <thead className="bg-blue-800 text-white">
                    <tr>
                    <th className="px-4 py-2">Estudiante</th>
                    <th className="px-4 py-2">Visita</th>
                    <th className="px-4 py-2">Docente</th>
                    <th className="px-4 py-2">Estado</th>
                    <th className="px-4 py-2">Fecha Envío</th>
                    <th className="px-4 py-2">Geocerca</th>
                    </tr>
                </thead>
                <tbody className="bg-white/5 divide-y divide-white/10">
                    {evidences.length > 0 ? evidences.map((e) => (
                    <tr key={e.id}>
                        <td className="px-4 py-2">{e.group_member?.user?.username || "-"}</td>
                        <td className="px-4 py-2">{e.visita?.nombre || "-"}</td>
                        <td className="px-4 py-2">{e.review?.docente?.username || "-"}</td>
                        <td className="px-4 py-2">
                        {e.estado === "aprobada" ? "✅ Aprobada" : e.estado === "rechazada" ? "❌ Rechazada" : "⚠️ Pendiente"}
                        </td>
                        <td className="px-4 py-2">{e.tomado_en || "-"}</td>
                        <td className="px-4 py-2">{e.en_geofence ? "✅" : "❌"}</td>
                    </tr>
                    )) : (
                    <tr>
                        <td colSpan="6" className="text-center text-gray-500 py-4">No hay evidencias registradas.</td>
                    </tr>
                    )}
                </tbody>
                </table>
            </div>
            </section>

            {/* Visitas */}
            <section>
            <h4 className="text-xl font-semibold text-blue-400 mb-4">Visitas Realizadas</h4>
            {visits.length > 0 ? (
                <ul className="divide-y divide-white/10 rounded-xl border border-white/10 bg-white/5 shadow-md">
                {visits.map((v) => (
                    <li key={v.id} className="flex justify-between items-center px-4 py-3">
                    <div>
                        <strong>{v.nombre || "-"}</strong>{" "}
                        <span className="text-gray-400">— Docente: {v.creado_por || "Desconocido"}</span>
                    </div>
                    <span className="bg-blue-700 text-white rounded-full px-3 py-1 text-sm">
                        {v.fecha_visita?.split("T")[0] || "-"}
                    </span>
                    </li>
                ))}
                </ul>
            ) : <p className="text-gray-400">No hay visitas registradas.</p>}
            </section>
        </div>
        </div>
    );
}
