// src/components/admin/CareerManagement.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // 1. Importar useNavigate
import axios from 'axios';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast'; 

const API_URL = "http://127.0.0.1:8000/api";
const ADMIN_CAREER_ENDPOINT = `${API_URL}/admin/careers/`; 
const SEMESTERS_ENDPOINT = `${API_URL}/semesters/`; 

// Componente principal de gestión de Carreras
export default function CareerManagement() {
    const navigate = useNavigate(); // Inicializar useNavigate

    const [careers, setCareers] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [loading, setLoading] = useState(true); // Añadir estado de carga
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentCareer, setCurrentCareer] = useState(null);

    useEffect(() => {
        fetchCareers();
        fetchSemesters();
    }, []);

    const fetchCareers = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get(ADMIN_CAREER_ENDPOINT, { 
                headers: { Authorization: `Bearer ${token}` }
            });
            setCareers(response.data);
            setLoading(false); // Finalizar carga
        } catch (error) {
            toast.error("Error al cargar carreras.");
            setLoading(false);
        }
    };

    const fetchSemesters = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get(SEMESTERS_ENDPOINT, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSemesters(response.data);
        } catch (error) {
            toast.error("Error al cargar semestres.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("¿Seguro que quieres eliminar esta carrera?")) return;
        try {
            const token = localStorage.getItem('access_token');
            await axios.delete(`${ADMIN_CAREER_ENDPOINT}${id}/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Carrera eliminada con éxito.");
            fetchCareers();
        } catch (error) {
            console.error("Error deleting career:", error.response?.data);
            toast.error("Error al eliminar carrera. Verifica dependencias.");
        }
    };

    const handleOpenModal = (career = null) => {
        setCurrentCareer(career);
        setIsModalOpen(true);
    };

    if (loading) {
        return (
             <div className="min-h-screen flex items-center justify-center text-white bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-[#0b0c10]">
                <p className="text-lg italic text-gray-300">Cargando datos de Carreras...</p>
            </div>
        );
    }

    // Función auxiliar para obtener el nombre del semestre
    const getSemesterName = (semesterId) => {
        const semester = semesters.find(s => s.id === semesterId);
        // Si tienes la información del año en el objeto semestre, úsala. Si no, solo el nombre del semestre.
        return semester ? `${semester.nombre} (${semester.year_nombre || 'N/A'})` : 'N/A';
    };

    return (
        // Aplicar estilos de fondo degradado al contenedor principal
        <div className="min-h-screen bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-[#0b0c10] text-white flex flex-col">
            
            {/* Header con botón Volver al Dashboard */}
            <motion.header 
                initial={{ opacity: 0, y: -40 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.7 }} 
                className="w-full border-b border-white/10 bg-white/5 backdrop-blur-md py-6 shadow-md"
            >
                <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 px-6">
                    <h1 className="text-4xl font-extrabold tracking-tight text-blue-100 drop-shadow-md">
                        Gestión de Carreras 🎓
                    </h1>
                    {/* Botón para Volver al Dashboard del Admin */}
                    <Button 
                        onClick={() => navigate('/dashboard-admin')} 
                        color="blue-secondary"
                        className="shadow-md hover:shadow-blue-500/40"
                    >
                        ← Volver al Dashboard
                    </Button>
                </div>
            </motion.header>

            <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-10">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-bold text-blue-200">Carreras Registradas</h2>
                    <Button onClick={() => handleOpenModal()} color="green">
                        ➕ Crear Nueva Carrera
                    </Button>
                </div>

                {careers.length === 0 ? (
                    <p className="text-gray-400 italic text-center py-10">No hay carreras registradas.</p>
                ) : (
                    <div className="space-y-4">
                        {/* Sustituimos la tabla por una lista estilizada para mejor visibilidad en el diseño oscuro */}
                        {careers.map((career) => (
                            <motion.li
                                key={career.id}
                                className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-white/10 rounded-xl border border-blue-400/40 backdrop-blur-sm hover:shadow-blue-500/30 transition-all"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div className="sm:w-2/3 mb-3 sm:mb-0">
                                    <p className="text-xl font-semibold text-white">{career.nombre}</p>
                                    <p className="text-sm text-gray-300">
                                        **Código:** {career.codigo} | **Semestre Base:** {getSemesterName(career.semester)}
                                    </p>
                                </div>
                                <div className="flex gap-3 mt-2 sm:mt-0">
                                    <Button onClick={() => handleOpenModal(career)} color="yellow">
                                        ✏️ Editar
                                    </Button>
                                    <Button onClick={() => handleDelete(career.id)} color="red">
                                        🗑️ Eliminar
                                    </Button>
                                </div>
                            </motion.li>
                        ))}
                    </div>
                )}
                
                <CareerModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    career={currentCareer}
                    semesters={semesters} 
                    fetchCareers={fetchCareers}
                />
            </main>
        </div>
    );
}

// Modal para crear o editar Carreras
const CareerModal = ({ isOpen, onClose, career, semesters, fetchCareers }) => {
    const [nombre, setNombre] = useState('');
    const [codigo, setCodigo] = useState('');
    const [semesterId, setSemesterId] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const isEdit = !!career;

    useEffect(() => {
        if (career) {
            setNombre(career.nombre);
            setCodigo(career.codigo);
            // Convertir a string para el selector si es necesario, aunque en React no siempre es estricto
            setSemesterId(career.semester ? String(career.semester) : ''); 
        } else {
            setNombre('');
            setCodigo('');
            setSemesterId('');
        }
    }, [career]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        // Aseguramos que semester sea null si no se selecciona nada (si la API lo permite/espera)
        const finalSemesterId = semesterId === '' ? null : semesterId; 

        const data = {
            nombre: nombre,
            codigo: codigo,
            // Enviamos el ID del semestre como entero o null
            semester: finalSemesterId ? parseInt(finalSemesterId) : null, 
        };

        try {
            const token = localStorage.getItem('access_token');
            if (career) {
                // Editar
                await axios.put(`${ADMIN_CAREER_ENDPOINT}${career.id}/`, data, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success("Carrera actualizada con éxito.");
            } else {
                // Crear
                await axios.post(ADMIN_CAREER_ENDPOINT, data, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success("Carrera creada con éxito.");
            }
            fetchCareers();
            onClose();
        } catch (error) {
            console.error("Error in submission:", error.response?.data);
            const errorMsg = error.response?.data?.nombre || error.response?.data?.codigo || "Verifica que el código y el nombre sean únicos, y que los campos requeridos estén llenos.";
            toast.error(`Error: ${errorMsg}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
            <motion.div
                className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-blue-400/40 max-w-md w-full text-white shadow-lg"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
            >
                <h3 className="text-2xl font-bold mb-6 text-blue-200">{isEdit ? 'Editar Carrera' : 'Crear Carrera'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="career-nombre" className="block text-sm font-medium text-blue-300">Nombre</label>
                        <input
                            type="text"
                            id="career-nombre"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="career-codigo" className="block text-sm font-medium text-blue-300">Código</label>
                        <input
                            type="text"
                            id="career-codigo"
                            value={codigo}
                            onChange={(e) => setCodigo(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="career-semester" className="block text-sm font-medium text-blue-300">Semestre Base</label>
                        <select
                            id="career-semester"
                            value={semesterId}
                            onChange={(e) => setSemesterId(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="" className="bg-[#2c3e50] text-white">(Opcional) Asignar Semestre</option>
                            {semesters.map(semester => (
                                <option key={semester.id} value={semester.id} className="bg-[#2c3e50] text-white">
                                    {semester.nombre} - Año: {semester.year_nombre || 'N/A'}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <Button onClick={onClose} color="gray" type="button">
                            Cancelar
                        </Button>
                        <Button type="submit" color="green" disabled={isLoading}>
                            {isLoading ? 'Guardando...' : isEdit ? 'Guardar Cambios' : 'Crear'}
                        </Button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

// --------------------------------------------------------------------------------
// Componente auxiliar de Botón (Alineado con YearManagement y SemesterManagement)
// --------------------------------------------------------------------------------
function Button({ onClick, color = "blue", children, type="button", className="" , disabled=false}) {
    let colorClasses = "";
    
    if (color === "red") {
        colorClasses = "bg-red-600 hover:bg-red-800";
    } else if (color === "green") {
        colorClasses = "bg-green-600 hover:bg-green-800";
    } else if (color === "yellow") {
        colorClasses = "bg-yellow-500 hover:bg-yellow-600";
    } else if (color === "blue-secondary") {
        // Estilo específico para el botón de Volver
        colorClasses = "bg-blue-600 hover:bg-blue-800 text-white px-5 py-2.5 rounded-xl font-semibold shadow-md transition-all duration-200";
    } else if (color === "gray") {
        colorClasses = "bg-gray-500 hover:bg-gray-600";
    } else { // Default es blue
        colorClasses = "bg-blue-600 hover:bg-blue-700";
    }
    
    const baseStyle = color !== "blue-secondary" 
        ? "px-5 py-2 rounded-lg font-semibold transition-transform hover:scale-105" 
        : "";

    return (
        <button
            type={type}
            onClick={onClick}
            className={`${colorClasses} ${baseStyle} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={disabled}
        >
            {children}
        </button>
    );
}