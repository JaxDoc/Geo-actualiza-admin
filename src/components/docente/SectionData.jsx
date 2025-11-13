import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import apiClient from "../../api/apiClient";
import { getAccessToken, logout } from "../../api/authApi";

export default function SectionData() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [section, setSection] = useState(null);
    const [groups, setGroups] = useState([]);
    const [students, setStudents] = useState([]);
    const [visits, setVisits] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showModal, setShowModal] = useState(false);
    const [editGroup, setEditGroup] = useState(null);
    const [groupName, setGroupName] = useState("");
    const [selectedStudents, setSelectedStudents] = useState([]);

    // ==================== Funciones auxiliares ====================
    const getVisitDate = (visit) => {
        // Cambiado para usar fecha_visita del serializer
        const dateStr = visit.fecha_visita || visit.created_at || visit.timestamp;
        if (!dateStr) return null;
        const date = new Date(dateStr);
        return isNaN(date) ? null : date;
    };

    const getVisitCreator = (visit) => {
        // Simplificado, en el serializer ya viene como string
        return visit.creado_por || "Desconocido";
    };

    // ==================== Cargar datos de la sección ====================
    useEffect(() => {
        const loadSectionData = async () => {
        const token = getAccessToken();
        if (!token) {
            logout();
            return;
        }

        try {
            // Sección
            const { data } = await apiClient.get(`sections/${id}/`);
            setSection(data);

            const alumnos = data.students || data.users || [];
            setStudents(
            alumnos.map((s, index) => ({
                id: s.id ?? index,
                username: s.username || s.nombre || `Alumno ${index + 1}`,
            }))
            );

            // Grupos
            const { data: groupsData } = await apiClient.get(`groups/section/${id}/`);
            setGroups(groupsData.map((g) => ({ ...g, members: g.members || [] })));

            // Visitas
            const { data: visitsData } = await apiClient.get(`visits/?section=${id}`);
            const formattedVisits = (visitsData.results || visitsData).map((v) => ({
            ...v,
            date: getVisitDate(v),
            creatorName: getVisitCreator(v),
            }));
            setVisits(formattedVisits);
        } catch (err) {
            console.error("Error cargando datos:", err);
            if (err.response?.status === 401) logout();
            else alert("❌ No se pudieron cargar los datos de la sección.");
        } finally {
            setLoading(false);
        }
        };

        loadSectionData();
    }, [id]);

    // ==================== Guardar / Editar grupo ====================
    const handleSaveGroup = async () => {
        if (!groupName.trim()) {
        alert("⚠️ Ingrese un nombre para el grupo.");
        return;
        }

        try {
        const payload = { nombre: groupName, section_id: Number(id) };
        let group;

        if (editGroup) {
            await apiClient.put(`groups/${editGroup.id}/`, payload);
            const { data: updatedGroup } = await apiClient.get(`groups/${editGroup.id}/`);
            group = updatedGroup;

            const existingMemberIds = group.members?.map((m) => m.user?.id).filter(Boolean) || [];
            const studentsToAdd = selectedStudents.filter((sid) => !existingMemberIds.includes(sid));
            const studentsToRemove = existingMemberIds.filter((sid) => !selectedStudents.includes(sid));

            for (const studentId of studentsToAdd) {
            try {
                await apiClient.post("groupmembers/", { group: editGroup.id, user: studentId });
            } catch (err) {
                if (err.response?.status !== 400) console.error(err.response?.data || err);
            }
            }

            for (const studentId of studentsToRemove) {
            const member = group.members.find((m) => m.user?.id === studentId);
            if (member) {
                try {
                await apiClient.delete(`groupmembers/${member.id}/`);
                } catch (err) {
                console.warn(`No se pudo eliminar al estudiante ${studentId}`, err.response?.data || err);
                }
            }
            }
        } else {
            const groupResponse = await apiClient.post("groups/", payload);
            group = groupResponse.data;

            for (const studentId of selectedStudents) {
            try {
                await apiClient.post("groupmembers/", { group: group.id, user: studentId });
            } catch (err) {
                console.warn(err.response?.data || err);
            }
            }
        }

        const { data: updatedGroups } = await apiClient.get(`groups/section/${id}/`);
        setGroups(updatedGroups.map((g) => ({ ...g, members: g.members || [] })));

        setShowModal(false);
        setEditGroup(null);
        setGroupName("");
        setSelectedStudents([]);
        } catch (err) {
        console.error("Error guardando grupo:", err.response?.data || err);
        alert(err.response?.data?.detail || "❌ No se pudo guardar el grupo.");
        }
    };

    // ==================== Eliminar grupo ====================
    const handleDeleteGroup = async (groupId) => {
        if (!window.confirm("¿Eliminar este grupo permanentemente?")) return;
        try {
        await apiClient.delete(`groups/${groupId}/`);
        setGroups(groups.filter((g) => g.id !== groupId));
        } catch (err) {
        console.error("Error eliminando grupo:", err);
        alert("❌ No se pudo eliminar el grupo.");
        }
    };

    if (loading)
        return (
        <div className="min-h-screen flex items-center justify-center text-white bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-[#0b0c10]">
            <p className="text-lg italic text-gray-300">Cargando datos...</p>
        </div>
        );

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-[#0b0c10] text-white flex flex-col">
        {/* Header */}
        <motion.header
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="w-full border-b border-white/10 bg-white/5 backdrop-blur-md py-6 shadow-md"
        >
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 px-6">
            <div>
                <h1 className="text-4xl font-extrabold tracking-tight text-blue-100 drop-shadow-md">
                {section?.course?.nombre || "Sección sin curso"}
                </h1>
                <p className="text-blue-300 mt-1">
                Carrera: <span className="text-blue-200">{section?.course?.career || "Sin carrera"}</span>
                </p>
                <p className="text-gray-300 text-sm">
                Sección: <span className="text-gray-100">{section?.nombre}</span> — Alumnos:{" "}
                <span className="text-gray-100">{students.length}</span>
                </p>
            </div>
            <button
                onClick={() => navigate(-1)}
                className="bg-blue-600 hover:bg-blue-800 text-white px-5 py-2.5 rounded-xl font-semibold shadow-md hover:shadow-blue-500/40 transition-all duration-200"
            >
                ← Volver
            </button>
            </div>
        </motion.header>

        {/* Contenido principal */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-10 space-y-14">
            {/* Sección de Grupos */}
            <section>
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold text-blue-200">Grupos</h2>
                <button
                onClick={() => {
                    setEditGroup(null);
                    setGroupName("");
                    setSelectedStudents([]);
                    setShowModal(true);
                }}
                className="bg-green-600 hover:bg-green-800 text-white px-4 py-2 rounded-lg font-semibold shadow-md hover:shadow-green-500/40 transition-transform hover:scale-105"
                >
                + Crear Grupo
                </button>
            </div>

            {groups.length === 0 ? (
                <p className="text-gray-400 italic text-center">No hay grupos creados para esta sección.</p>
            ) : (
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {groups.map((group) => (
                    <motion.div
                    key={group.id}
                    whileHover={{ scale: 1.03 }}
                    transition={{ type: "spring", stiffness: 160, damping: 14 }}
                    className="bg-white/10 border border-blue-400/40 rounded-2xl backdrop-blur-md shadow-lg hover:shadow-blue-500/30 hover:bg-white/15 transition-all p-6 flex flex-col"
                    >
                    <h3 className="text-xl font-semibold text-blue-100 mb-2">{group.nombre}</h3>
                    <p className="text-sm text-gray-300 mb-3">
                        Estudiantes: {group.members?.length ?? 0}
                    </p>

                    <div className="flex flex-wrap gap-2 text-sm text-gray-200 mb-4">
                        {group.members?.length ? (
                        group.members.map((m, idx) => (
                            <span key={m.user?.id ?? idx} className="bg-blue-500/30 px-2 py-1 rounded-lg">
                            {m.user?.username || `Alumno ${idx + 1}`}
                            </span>
                        ))
                        ) : (
                        <p className="text-gray-500 italic">Sin estudiantes asignados</p>
                        )}
                    </div>

                    <div className="flex justify-between mt-auto">
                        <button
                        onClick={() => {
                            setEditGroup(group);
                            setGroupName(group.nombre);
                            setSelectedStudents(
                            group.members?.map((m) => m.user?.id).filter(Boolean) || []
                            );
                            setShowModal(true);
                        }}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded-md text-sm font-semibold transition-all"
                        >
                        ✏️ Editar
                        </button>
                        <button
                        onClick={() => handleDeleteGroup(group.id)}
                        className="bg-red-600 hover:bg-red-800 text-white px-3 py-1 rounded-md text-sm font-semibold transition-all"
                        >
                        🗑️ Eliminar
                        </button>
                    </div>
                    </motion.div>
                ))}
                </div>
            )}
            </section>

            {/* Sección de Visitas */}
            <section>
                <h2 className="text-2xl font-bold text-blue-200 mb-6">Visitas realizadas en esta Sección</h2>

                {visits.length === 0 ? (
                    <p className="text-gray-400 italic text-center">
                        Aún no se han registrado visitas para esta sección.
                    </p>
                ) : (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {visits
                            .sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0))
                            .map((visit, idx) => (
                                <motion.div
                                    key={visit.id ?? idx}
                                    whileHover={{ scale: 1.03 }}
                                    transition={{ type: "spring", stiffness: 150, damping: 14 }}
                                    className="bg-white/10 border border-blue-400/30 rounded-2xl p-5 shadow-lg hover:shadow-blue-400/40 hover:bg-white/15 transition-all backdrop-blur-md"
                                >
                                    <div className="flex flex-col h-full">
                                        <div className="flex justify-between items-center mb-3">
                                            <h4 className="text-lg font-semibold text-blue-100 truncate">
                                                {visit.nombre || `Visita #${visit.id ?? idx}`}
                                            </h4>
                                            {visit.date && (
                                                <span className="text-sm text-blue-300 bg-white/10 px-3 py-1 rounded-lg">
                                                    {visit.date.toLocaleDateString("es-CL", {
                                                        day: "2-digit",
                                                        month: "short",
                                                        year: "numeric",
                                                    })}
                                                </span>
                                            )}
                                        </div>

                                        {visit.descripcion && (
                                            <p className="text-gray-300 text-sm mb-3 line-clamp-3">
                                                {visit.descripcion}
                                            </p>
                                        )}

                                        <div className="mt-auto flex justify-between items-center text-sm text-gray-400 pt-2 border-t border-white/10">
                                            <span>
                                                🧑‍💼 <span className="text-blue-200">{visit.creatorName}</span>
                                            </span>
                                            {visit.fecha_visita && (
                                                <span className="text-blue-300">
                                                    {visit.date
                                                        ?.toLocaleTimeString("es-CL", {
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                        })
                                                        .replace(":", "h")}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                    </div>
                )}
            </section>
        </main>

        {/* Modal Crear/Editar Grupo */}
        {showModal && (
            <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-blue-400/40 max-w-md w-full text-white shadow-lg">
                <h3 className="text-2xl font-bold mb-4 text-blue-200">{editGroup ? "Editar Grupo" : "Crear Grupo"}</h3>

                <input
                type="text"
                placeholder="Nombre del grupo"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full bg-white/10 border border-blue-300/40 rounded-lg p-2 mb-4 text-white"
                />

                <label className="block mb-2 text-blue-200 font-semibold">Asignar estudiantes:</label>
                <div className="max-h-40 overflow-y-auto border border-blue-400/40 rounded-lg p-2 bg-white/5">
                {students.length === 0 ? (
                    <p className="text-gray-400 italic">No hay estudiantes disponibles.</p>
                ) : (
                    students.map((s) => (
                    <label key={s.id} className="flex items-center gap-2 mb-1 cursor-pointer">
                        <input
                        type="checkbox"
                        checked={selectedStudents.includes(s.id)}
                        onChange={() =>
                            setSelectedStudents((prev) =>
                            prev.includes(s.id) ? prev.filter((x) => x !== s.id) : [...prev, s.id]
                            )
                        }
                        />
                        <span>{s.username}</span>
                    </label>
                    ))
                )}
                </div>

                <div className="mt-6 flex justify-end gap-3">
                <button
                    onClick={() => {
                    setShowModal(false);
                    setEditGroup(null);
                    setGroupName("");
                    setSelectedStudents([]);
                    }}
                    className="px-4 py-2 rounded-lg bg-gray-500 hover:bg-gray-600"
                >
                    Cancelar
                </button>
                <button
                    onClick={handleSaveGroup}
                    className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 font-semibold"
                >
                    Guardar
                </button>
                </div>
            </div>
            </div>
        )}
        </div>
    );
}
