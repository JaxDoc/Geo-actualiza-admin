// src/components/admin/YearManagement.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // 👈 1. Importar useNavigate
import axios from 'axios';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast'; 

// URL base de tu API de Django
const API_URL = "http://127.0.0.1:8000/api"; 

export default function YearManagement() {
    // 1. Inicializar useNavigate
    const navigate = useNavigate(); 
    
    const [years, setYears] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentYear, setCurrentYear] = useState(null); // Para editar

    // Cargar los años al iniciar
    useEffect(() => {
        fetchYears();
    }, []);

    const fetchYears = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('access_token');
            // Usamos el endpoint para Años (asumiendo que tiene CRUD completo)
            const response = await axios.get(`${API_URL}/years/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setYears(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching years:", error);
            toast.error("Error al cargar los años académicos.");
            setLoading(false);
        }
    };
    
    const handleCreate = () => {
        setCurrentYear(null);
        setIsModalOpen(true);
    };

    const handleEdit = (year) => {
        setCurrentYear(year);
        setIsModalOpen(true);
    };
    
    const handleDelete = async (id) => {
        if (!window.confirm("¿Estás seguro de que deseas eliminar este año?")) return;
        
        try {
            const token = localStorage.getItem('access_token');
            await axios.delete(`${API_URL}/years/${id}/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Año eliminado con éxito.");
            fetchYears(); // Recargar la lista
        } catch (error) {
            console.error("Error deleting year:", error);
            toast.error("Error al eliminar el año.");
        }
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
                        Gestión de Años (Year) 📅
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
            
            {/* Contenido principal */}
            <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-10">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-bold text-blue-200">Años Registrados</h2>
                    <Button onClick={handleCreate} color="green">
                        + Nuevo Año
                    </Button>
                </div>

                {years.length === 0 ? (
                    <p className="text-gray-400 italic text-center py-10">No hay años académicos registrados.</p>
                ) : (
                    <div className="space-y-4">
                        {years.map((year) => (
                            <motion.li
                                key={year.id}
                                // 2. Aplicar estilos de item de lista unificados
                                className="flex justify-between items-center p-4 bg-white/10 rounded-xl border border-blue-400/40 backdrop-blur-sm hover:shadow-blue-500/30 transition-all"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div>
                                    <p className="text-xl font-semibold text-white">{year.nombre}</p>
                                    <p className="text-sm text-gray-300">
                                        Período: {year.fecha_inicio} al {year.fecha_fin}
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <Button onClick={() => handleEdit(year)} color="yellow">
                                        ✏️ Editar
                                    </Button>
                                    <Button onClick={() => handleDelete(year.id)} color="red">
                                        🗑️ Eliminar
                                    </Button>
                                </div>
                            </motion.li>
                        ))}
                    </div>
                )}
            </main>
            
            <YearModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)}
                onSave={fetchYears} 
                initialData={currentYear}
            />
        </div>
    );
}

// --------------------------------------------------------------------------------
// Componente Modal para Crear/Editar Año
// --------------------------------------------------------------------------------

function YearModal({ isOpen, onClose, onSave, initialData }) {
    const [nombre, setNombre] = useState('');
    const [fechaInicio, setFechaInicio] = useState('');
    const [fechaFin, setFechaFin] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const isEdit = !!initialData;

    useEffect(() => {
        if (initialData) {
            setNombre(initialData.nombre);
            setFechaInicio(initialData.fecha_inicio || '');
            setFechaFin(initialData.fecha_fin || '');
        } else {
            setNombre('');
            setFechaInicio('');
            setFechaFin('');
        }
    }, [initialData]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        const data = {
            nombre,
            fecha_inicio: fechaInicio || null,
            fecha_fin: fechaFin || null,
        };
        
        try {
            const token = localStorage.getItem('access_token');
            if (isEdit) {
                await axios.put(`${API_URL}/years/${initialData.id}/`, data, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success("Año actualizado con éxito.");
            } else {
                await axios.post(`${API_URL}/years/`, data, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success("Año creado con éxito.");
            }
            onSave();
            onClose();
        } catch (error) {
            console.error("Error saving year:", error.response?.data || error);
            toast.error(`Error al guardar: ${error.response?.data?.nombre?.[0] || "Verifica que el nombre sea único y las fechas sean válidas."}`);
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
                <h3 className="text-2xl font-bold mb-6 text-blue-200">{isEdit ? "Editar Año" : "Crear Nuevo Año"}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="nombre" className="block text-sm font-medium text-blue-300">Nombre del Año (Ej: 2025)</label>
                        <input
                            type="text"
                            id="nombre"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            required
                            // 2. Aplicar estilos de input unificados
                            className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="fecha_inicio" className="block text-sm font-medium text-blue-300">Fecha Inicio</label>
                        <input
                            type="date"
                            id="fecha_inicio"
                            value={fechaInicio}
                            onChange={(e) => setFechaInicio(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="fecha_fin" className="block text-sm font-medium text-blue-300">Fecha Fin</label>
                        <input
                            type="date"
                            id="fecha_fin"
                            value={fechaFin}
                            onChange={(e) => setFechaFin(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" onClick={onClose} color="gray">Cancelar</Button>
                        <Button type="submit" color="green" disabled={isLoading}>
                            {isLoading ? 'Guardando...' : isEdit ? "Guardar Cambios" : "Crear Año"}
                        </Button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}

// --------------------------------------------------------------------------------
// Componente auxiliar de Botón (Ajustado a los nuevos colores)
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
        // Estilo específico para el botón de Volver, igual al del SectionData
        colorClasses = "bg-blue-600 hover:bg-blue-800 text-white px-5 py-2.5 rounded-xl font-semibold shadow-md transition-all duration-200";
    } else if (color === "gray") {
        colorClasses = "bg-gray-500 hover:bg-gray-600";
    } else { // Default es blue
        colorClasses = "bg-blue-600 hover:bg-blue-700";
    }
    
    // Si no es el botón blue-secondary, aplicamos la clase base para el resto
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