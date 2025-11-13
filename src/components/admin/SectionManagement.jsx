// src/components/admin/SectionManagement.jsx

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast'; 

// --------------------------------------------------------------------------------
// CONFIGURACIÓN DE ENDPOINTS
// --------------------------------------------------------------------------------
const API_URL = "http://127.0.0.1:8000/api";
const ADMIN_SECTION_ENDPOINT = `${API_URL}/admin/sections/`; 
const COURSES_ENDPOINT = `${API_URL}/courses/`; 

const USER_PROFILES_BASE_URL = `${API_URL}/users`; 

const TEACHERS_ENDPOINT = `${USER_PROFILES_BASE_URL}/teachers/`; 
const STUDENTS_ENDPOINT = `${USER_PROFILES_BASE_URL}/students/`; 

// --------------------------------------------------------------------------------
// COMPONENTE AUXILIAR: TagSelectInput (IMPLEMENTA LA LÓGICA TAG/PILL) 💡
// --------------------------------------------------------------------------------
const TagSelectInput = ({ label, items, selectedIds, setSelectedIds, idPrefix }) => {
    // items: Lista de todos los posibles usuarios (docentes o estudiantes)
    // selectedIds: Array de IDs actualmente seleccionados
    // setSelectedIds: Setter para el estado de IDs

    const [searchTerm, setSearchTerm] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const wrapperRef = useRef(null);

    // Usuarios actualmente seleccionados (objetos completos)
    const selectedItems = items.filter(item => selectedIds.includes(item.id));

    // Usuarios disponibles para seleccionar (filtrados por búsqueda y excluyendo seleccionados)
    const availableItems = items.filter(item => 
        !selectedIds.includes(item.id) &&
        (item.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         item.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
         item.username.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const toggleItem = (itemId) => {
        setSelectedIds(prev => 
            prev.includes(itemId)
                ? prev.filter(id => id !== itemId)
                : [...prev, itemId]
        );
        // Opcional: Limpiar búsqueda después de seleccionar
        setSearchTerm(''); 
    };

    const handleRemoveTag = (itemId) => {
        setSelectedIds(prev => prev.filter(id => id !== itemId));
    };

    // Cerrar el dropdown si se hace click fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                // Pequeño delay para permitir el click en el ítem antes de cerrarse
                setTimeout(() => setIsDropdownOpen(false), 100); 
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [wrapperRef]);


    return (
        <div className="relative" ref={wrapperRef}>
            <label className="block text-sm font-medium text-blue-300 mb-2">{label}</label>
            
            <div 
                className="min-h-[40px] px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg focus-within:ring-2 focus-within:ring-blue-500 transition-all"
                onClick={() => setIsDropdownOpen(true)} // Abre el dropdown al hacer clic en el contenedor
            >
                {/* Visualización de Tags/Pills de elementos seleccionados */}
                <div className="flex flex-wrap gap-2 mb-2">
                    {selectedItems.map(item => (
                        <span 
                            key={item.id} 
                            className="flex items-center text-sm bg-blue-600 text-white px-2 py-0.5 rounded-full"
                        >
                            {item.first_name || item.username}
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation(); // Evita que el clic propague y abra/cierre algo
                                    handleRemoveTag(item.id);
                                }}
                                className="ml-1 text-white/80 hover:text-white font-bold text-xs leading-none"
                            >
                                &times;
                            </button>
                        </span>
                    ))}
                </div>

                {/* Input de Búsqueda */}
                <input
                    type="text"
                    placeholder={`Buscar y añadir ${label.toLowerCase()}...`}
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setIsDropdownOpen(true); // Asegura que el dropdown se abra al escribir
                    }}
                    onFocus={() => setIsDropdownOpen(true)}
                    className="block w-full bg-transparent text-white placeholder-gray-400 focus:outline-none"
                />
            </div>

            {/* Dropdown de Resultados de Búsqueda */}
            {isDropdownOpen && availableItems.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-[#2c3e50] border border-blue-500 rounded-lg shadow-xl max-h-40 overflow-y-auto">
                    {availableItems.map(item => (
                        <div
                            key={item.id}
                            className="px-4 py-2 cursor-pointer hover:bg-blue-600 transition-colors text-white text-sm"
                            onClick={() => {
                                toggleItem(item.id);
                                // No cerramos el dropdown aquí para permitir seleccionar varios rápidamente
                                // setIsDropdownOpen(false); 
                            }}
                        >
                            {item.first_name} {item.last_name} ({item.username})
                        </div>
                    ))}
                </div>
            )}
            {isDropdownOpen && availableItems.length === 0 && searchTerm && (
                <div className="absolute z-10 w-full mt-1 bg-[#2c3e50] border border-blue-500 rounded-lg shadow-xl">
                    <div className="px-4 py-2 text-gray-400 text-sm italic">No se encontraron resultados.</div>
                </div>
            )}
        </div>
    );
};


// --------------------------------------------------------------------------------
// COMPONENTE PRINCIPAL: SectionManagement
// --------------------------------------------------------------------------------
export default function SectionManagement() {
    const navigate = useNavigate();
    
    const [sections, setSections] = useState([]);
    const [courses, setCourses] = useState([]); 
    const [teachers, setTeachers] = useState([]); 
    const [students, setStudents] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentSection, setCurrentSection] = useState(null);

    useEffect(() => {
        fetchSections();
        fetchCourses();
        fetchTeachers(); 
        fetchStudents(); 
    }, []);

    const getAuthHeaders = () => ({
        headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
    });

    const fetchSections = async () => {
        try {
            const response = await axios.get(ADMIN_SECTION_ENDPOINT, getAuthHeaders());
            setSections(response.data);
            setLoading(false);
        } catch (error) {
            toast.error("Error al cargar secciones.");
            setLoading(false);
        }
    };

    const fetchCourses = async () => {
        try {
            const response = await axios.get(COURSES_ENDPOINT, getAuthHeaders());
            setCourses(response.data);
        } catch (error) {
            toast.error("Error al cargar cursos.");
        }
    };
    
    const fetchTeachers = async () => {
        try {
            const response = await axios.get(TEACHERS_ENDPOINT, getAuthHeaders());
            setTeachers(response.data);
        } catch (error) {
            console.error("Error fetching teachers:", error);
            toast.error("Error al cargar docentes. Asegúrate de implementar @action(teachers).");
        }
    };

    const fetchStudents = async () => {
        try {
            const response = await axios.get(STUDENTS_ENDPOINT, getAuthHeaders());
            setStudents(response.data);
        } catch (error) {
            console.error("Error fetching students:", error);
            toast.error("Error al cargar estudiantes. Asegúrate de implementar @action(students).");
        }
    };


    const handleDelete = async (id) => {
        if (!window.confirm("¿Seguro que quieres eliminar esta sección?")) return;
        try {
            await axios.delete(`${ADMIN_SECTION_ENDPOINT}${id}/`, getAuthHeaders());
            toast.success("Sección eliminada con éxito.");
            fetchSections();
        } catch (error) {
            toast.error("Error al eliminar sección. Verifica que no tenga dependencias.");
        }
    };

    const handleOpenModal = (section = null) => {
        setCurrentSection(section);
        setIsModalOpen(true);
    };

    if (loading) {
        return (
             <div className="min-h-screen flex items-center justify-center text-white bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-[#0b0c10]">
                 <p className="text-lg italic text-gray-300">Cargando datos de Secciones...</p>
             </div>
        );
    }
    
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
                    <h1 className="text-4xl font-extrabold tracking-tight text-blue-100 drop-shadow-md">
                        Gestión de Secciones 🧩
                    </h1>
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
                    <h2 className="text-2xl font-bold text-blue-200">Secciones Registradas</h2>
                    <Button onClick={() => handleOpenModal()} color="green">
                        ➕ Crear Nueva Sección
                    </Button>
                </div>

                {sections.length === 0 ? (
                    <p className="text-gray-400 italic text-center py-10">No hay secciones registradas.</p>
                ) : (
                    <div className="space-y-4">
                        {sections.map((section) => (
                            <motion.li
                                key={section.id}
                                className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-white/10 rounded-xl border border-blue-400/40 backdrop-blur-sm hover:shadow-blue-500/30 transition-all"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div className="sm:w-2/3 mb-3 sm:mb-0">
                                    <p className="text-xl font-semibold text-white">
                                        {section.course_nombre} - Sección {section.nombre}
                                    </p>
                                    <p className="text-sm text-gray-300">
                                        **Docentes:** {section.docentes_nombres || 'Sin asignar'} 
                                    </p>
                                </div>
                                <div className="flex gap-3 mt-2 sm:mt-0">
                                    <Button onClick={() => handleOpenModal(section)} color="yellow">
                                        ✏️ Editar
                                    </Button>
                                    <Button onClick={() => handleDelete(section.id)} color="red">
                                        🗑️ Eliminar
                                    </Button>
                                </div>
                            </motion.li>
                        ))}
                    </div>
                )}
                
                <SectionModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    section={currentSection}
                    courses={courses} 
                    teachers={teachers} 
                    students={students} 
                    fetchSections={fetchSections}
                />
            </main>
        </div>
    );
}

// --------------------------------------------------------------------------------
// MODAL PARA CREAR O EDITAR SECCIONES: SectionModal
// --------------------------------------------------------------------------------
const SectionModal = ({ isOpen, onClose, section, courses, teachers, students, fetchSections }) => {
    const [nombre, setNombre] = useState('');
    const [courseId, setCourseId] = useState('');
    const [docentesIds, setDocentesIds] = useState([]); 
    const [estudiantesIds, setEstudiantesIds] = useState([]); 
    const [isLoading, setIsLoading] = useState(false);
    const isEdit = !!section;

    useEffect(() => {
        if (section) {
            setNombre(section.nombre);
            setCourseId(section.course ? String(section.course) : ''); 
            // Aseguramos que los IDs cargados sean numéricos si es necesario
            setDocentesIds(section.docentes ? section.docentes.map(Number) : []); 
            setEstudiantesIds(section.estudiantes ? section.estudiantes.map(Number) : []); 
        } else {
            setNombre('');
            setCourseId('');
            setDocentesIds([]);
            setEstudiantesIds([]); 
        }
    }, [section]);

    if (!isOpen) return null;

    // Los manejadores de cambio originales (handleDocentesChange, handleEstudiantesChange) 
    // YA NO SON NECESARIOS, porque la lógica de selección se maneja dentro de TagSelectInput.

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        const data = {
            nombre: nombre,
            course: courseId ? parseInt(courseId) : null,
            docentes: docentesIds, 
            estudiantes: estudiantesIds, 
        };

        try {
            const token = localStorage.getItem('access_token');
            const url = section ? `${ADMIN_SECTION_ENDPOINT}${section.id}/` : ADMIN_SECTION_ENDPOINT;
            const method = section ? axios.put : axios.post;

            await method(url, data, { headers: { Authorization: `Bearer ${token}` } });
            toast.success(`Sección ${section ? 'actualizada' : 'creada'} con éxito.`);
            
            fetchSections();
            onClose();
        } catch (error) {
            console.error("Error in submission:", error.response?.data);
            const errorData = error.response?.data;
            let errorMsg = "Verifica los datos (Ej: curso seleccionado o nombre único).";

            if (errorData.nombre) errorMsg = `Nombre: ${errorData.nombre[0]}`;
            else if (errorData.course) errorMsg = `Curso: ${errorData.course[0]}`;
            else if (errorData.docentes) errorMsg = `Docentes: ${errorData.docentes[0]}`;
            else if (errorData.estudiantes) errorMsg = `Estudiantes: ${errorData.estudiantes[0]}`; 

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
                <h3 className="text-2xl font-bold mb-6 text-blue-200">{isEdit ? 'Editar Sección' : 'Crear Sección'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* Input Nombre de la Sección (A, B, C, etc.) */}
                    <div>
                        <label htmlFor="section-nombre" className="block text-sm font-medium text-blue-300">Nombre de la Sección (Ej: A, B)</label>
                        <input
                            type="text"
                            id="section-nombre"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    
                    {/* Selector de Curso */}
                    <div>
                        <label htmlFor="section-course" className="block text-sm font-medium text-blue-300">Curso Asociado</label>
                        <select
                            id="section-course"
                            value={courseId}
                            onChange={(e) => setCourseId(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                            required 
                        >
                            <option value="" className="bg-[#2c3e50] text-white">Seleccione un Curso</option>
                            {courses.map(course => (
                                <option key={course.id} value={course.id} className="bg-[#2c3e50] text-white">
                                    {course.nombre} ({course.career_nombre})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* 🚨 NUEVO: Selector Tag/Pill para Docentes */}
                    <TagSelectInput
                        label="Asignar Docentes (Buscar y Seleccionar)"
                        items={teachers}
                        selectedIds={docentesIds}
                        setSelectedIds={setDocentesIds}
                        idPrefix="teacher"
                    />
                    
                    {/* 🚨 NUEVO: Selector Tag/Pill para Estudiantes */}
                    <TagSelectInput
                        label="Asignar Estudiantes (Buscar y Seleccionar)"
                        items={students}
                        selectedIds={estudiantesIds}
                        setSelectedIds={setEstudiantesIds}
                        idPrefix="student"
                    />

                    <div className="flex justify-end gap-3 pt-4">
                        <Button onClick={onClose} color="gray" type="button" disabled={isLoading}>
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
// Componente auxiliar de Botón (Reutilizado)
// --------------------------------------------------------------------------------
function Button({ onClick, color = "blue", children, type="button", className="", disabled=false}) {
    let colorClasses = "";
    
    if (color === "red") {
        colorClasses = "bg-red-600 hover:bg-red-800";
    } else if (color === "green") {
        colorClasses = "bg-green-600 hover:bg-green-800";
    } else if (color === "yellow") {
        colorClasses = "bg-yellow-500 hover:bg-yellow-600";
    } else if (color === "blue-secondary") {
        colorClasses = "bg-blue-600 hover:bg-blue-800 text-white px-5 py-2.5 rounded-xl font-semibold shadow-md transition-all duration-200";
    } else if (color === "gray") {
        colorClasses = "bg-gray-500 hover:bg-gray-600";
    } else { 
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