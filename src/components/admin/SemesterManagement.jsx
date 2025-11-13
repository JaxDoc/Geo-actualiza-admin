// src/components/admin/SemesterManagement.jsx (Nota: Cambié el nombre de la carpeta a 'components')

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // 1. Importar useNavigate
import axios from 'axios';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast'; 

// URL base de la API
const API_URL = "http://127.0.0.1:8000/api";
const ADMIN_SEMESTER_ENDPOINT = `${API_URL}/admin/semesters/`; 
const YEARS_ENDPOINT = `${API_URL}/years/`; 


// Componente principal de gestión de Semestres
export default function SemesterManagement() {
    // 1. Inicializar useNavigate
    const navigate = useNavigate(); 
    
    const [semesters, setSemesters] = useState([]);
    const [years, setYears] = useState([]); 
    const [loading, setLoading] = useState(true); // Añadir estado de carga
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentSemester, setCurrentSemester] = useState(null);

    useEffect(() => {
        fetchSemesters();
        fetchYears(); 
    }, []);

    const fetchSemesters = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get(ADMIN_SEMESTER_ENDPOINT, { 
                headers: { Authorization: `Bearer ${token}` }
            });
            setSemesters(response.data);
            setLoading(false); // Finalizar carga
        } catch (error) {
            console.error("Error fetching semesters:", error);
            toast.error("Error al cargar semestres.");
            setLoading(false);
        }
    };

    const fetchYears = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get(YEARS_ENDPOINT, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setYears(response.data);
        } catch (error) {
            console.error("Error fetching years:", error);
            toast.error("Error al cargar años.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("¿Seguro que quieres eliminar este semestre?")) return;
        try {
            const token = localStorage.getItem('access_token');
            await axios.delete(`${ADMIN_SEMESTER_ENDPOINT}${id}/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Semestre eliminado con éxito.");
            fetchSemesters();
        } catch (error) {
            console.error("Error deleting semester:", error);
            toast.error("Error al eliminar semestre. Verifica que no tenga dependencias.");
        }
    };

    const handleOpenModal = (semester = null) => {
        setCurrentSemester(semester);
        setIsModalOpen(true);
    };

    if (loading) {
        return (
             <div className="min-h-screen flex items-center justify-center text-white bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-[#0b0c10]">
                <p className="text-lg italic text-gray-300">Cargando datos...</p>
            </div>
        );
    }

    return (
        // 2. Aplicar estilos de fondo degradado al contenedor principal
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
                        Gestión de Semestres 🗓️
                    </h1>
                    {/* 1. Botón para Volver al Dashboard del Admin */}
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
                    <h2 className="text-2xl font-bold text-blue-200">Semestres Registrados</h2>
                    <Button onClick={() => handleOpenModal()} color="green">
                        ➕ Crear Nuevo Semestre
                    </Button>
                </div>

                {semesters.length === 0 ? (
                    <p className="text-gray-400 italic text-center py-10">No hay semestres registrados.</p>
                ) : (
                    <div className="space-y-4">
                        {semesters.map((semester) => (
                            <motion.li
                                key={semester.id}
                                // 2. Aplicar estilos de item de lista unificados
                                className="flex justify-between items-center p-4 bg-white/10 rounded-xl border border-blue-400/40 backdrop-blur-sm hover:shadow-blue-500/30 transition-all"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div>
                                    <p className="text-xl font-semibold text-white">{semester.nombre}</p>
                                    <p className="text-sm text-gray-300">
                                        Año Académico: {years.find(y => y.id === semester.year)?.nombre || 'N/A'}
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <Button onClick={() => handleOpenModal(semester)} color="yellow">
                                        ✏️ Editar
                                    </Button>
                                    <Button onClick={() => handleDelete(semester.id)} color="red">
                                        🗑️ Eliminar
                                    </Button>
                                </div>
                            </motion.li>
                        ))}
                    </div>
                )}

                <SemesterModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    semester={currentSemester}
                    years={years} 
                    fetchSemesters={fetchSemesters}
                />
            </main>
        </div>
    );
}

// Modal para crear o editar Semestres
const SemesterModal = ({ isOpen, onClose, semester, years, fetchSemesters }) => {
    const [nombre, setNombre] = useState('');
    const [yearId, setYearId] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const isEdit = !!semester;

    useEffect(() => {
        if (semester) {
            setNombre(semester.nombre);
            // Asegurarse de que el ID sea numérico para el select
            setYearId(semester.year || ''); 
        } else {
            setNombre('');
            setYearId('');
        }
    }, [semester]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        const data = {
            nombre: nombre,
            year: yearId 
        };

        try {
            const token = localStorage.getItem('access_token');
            if (semester) {
                // Editar
                await axios.put(`${ADMIN_SEMESTER_ENDPOINT}${semester.id}/`, data, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success("Semestre actualizado con éxito.");
            } else {
                // Crear
                await axios.post(ADMIN_SEMESTER_ENDPOINT, data, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success("Semestre creado con éxito.");
            }
            fetchSemesters();
            onClose();
        } catch (error) {
            console.error("Error in submission:", error.response?.data);
            toast.error(`Error: ${error.response?.data?.nombre || "Verifica los datos (Ej: nombre único o año seleccionado)."} `);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
            <motion.div
                // 2. Aplicar estilos de modal unificados
                className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-blue-400/40 max-w-md w-full text-white shadow-lg"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
            >
                <h3 className="text-2xl font-bold mb-6 text-blue-200">{isEdit ? 'Editar Semestre' : 'Crear Semestre'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="semester-nombre" className="block text-sm font-medium text-blue-300">
                            Nombre del Semestre
                        </label>
                        <input
                            type="text"
                            id="semester-nombre"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            // 2. Aplicar estilos de input unificados
                            className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="semester-year" className="block text-sm font-medium text-blue-300">
                            Año Académico
                        </label>
                        <select
                            id="semester-year"
                            value={yearId}
                            onChange={(e) => setYearId(e.target.value)}
                            // 2. Aplicar estilos de select unificados
                            className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                            required
                        >
                            <option value="">Seleccione un Año</option>
                            {years.map(year => (
                                <option key={year.id} value={year.id} className="bg-[#2c3e50] text-white">
                                    {year.nombre}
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
// Componente auxiliar de Botón (Alineado con YearManagement)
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