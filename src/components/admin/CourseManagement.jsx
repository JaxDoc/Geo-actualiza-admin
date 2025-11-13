import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast'; 

// --------------------------------------------------------------------------------
// CONFIGURACIÓN DE ENDPOINTS
// --------------------------------------------------------------------------------
const API_URL = "http://127.0.0.1:8000/api";
const ADMIN_COURSE_ENDPOINT = `${API_URL}/admin/courses/`; 
const CAREERS_ENDPOINT = `${API_URL}/careers/`; 
const SEMESTERS_ENDPOINT = `${API_URL}/semesters/`; // 🚨 Endpoint de Semestres (asumimos que existe) revisar jaziel

// --------------------------------------------------------------------------------
// COMPONENTE PRINCIPAL: CourseManagement
// --------------------------------------------------------------------------------
export default function CourseManagement() {
    const navigate = useNavigate();
    
    const [courses, setCourses] = useState([]);
    const [careers, setCareers] = useState([]); 
    const [semesters, setSemesters] = useState([]); // 🚨 Nuevo estado para semestres
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentCourse, setCurrentCourse] = useState(null);

    useEffect(() => {
        fetchCourses();
        fetchCareers(); 
        fetchSemesters(); // Cargar los semestres disponibles
    }, []);

    const fetchCourses = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get(ADMIN_COURSE_ENDPOINT, { 
                headers: { Authorization: `Bearer ${token}` }
            });
            setCourses(response.data);
            setLoading(false);
        } catch (error) {
            toast.error("Error al cargar cursos.");
            setLoading(false);
        }
    };

    const fetchCareers = async () => {
        try {
            const token = localStorage.getItem('access_token');
            const response = await axios.get(CAREERS_ENDPOINT, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCareers(response.data);
        } catch (error) {
            toast.error("Error al cargar carreras.");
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
        if (!window.confirm("¿Seguro que quieres eliminar este curso?")) return;
        try {
            const token = localStorage.getItem('access_token');
            await axios.delete(`${ADMIN_COURSE_ENDPOINT}${id}/`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Curso eliminado con éxito.");
            fetchCourses();
        } catch (error) {
            console.error("Error deleting course:", error.response?.data);
            toast.error("Error al eliminar curso. Verifica que no tenga dependencias.");
        }
    };

    const handleOpenModal = (course = null) => {
        setCurrentCourse(course);
        setIsModalOpen(true);
    };

    if (loading) {
        return (
             <div className="min-h-screen flex items-center justify-center text-white bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-[#0b0c10]">
                 <p className="text-lg italic text-gray-300">Cargando datos de Cursos...</p>
             </div>
        );
    }
    
    return (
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
                        Gestión de Cursos 📚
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
                    <h2 className="text-2xl font-bold text-blue-200">Cursos Registrados</h2>
                    <Button onClick={() => handleOpenModal()} color="green">
                        ➕ Crear Nuevo Curso
                    </Button>
                </div>

                {courses.length === 0 ? (
                    <p className="text-gray-400 italic text-center py-10">No hay cursos registrados.</p>
                ) : (
                    <div className="space-y-4">
                        {courses.map((course) => (
                            <motion.li
                                key={course.id}
                                className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-white/10 rounded-xl border border-blue-400/40 backdrop-blur-sm hover:shadow-blue-500/30 transition-all"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div className="sm:w-2/3 mb-3 sm:mb-0">
                                    <p className="text-xl font-semibold text-white">{course.nombre}</p>
                                    <p className="text-sm text-gray-300">
                                        {/* 🚨 USAMOS career_nombre y semester_nombre del AdminSerializer */}
                                        **Carrera:** {course.career_nombre} | **Semestre:** {course.semester_nombre}
                                    </p>
                                </div>
                                <div className="flex gap-3 mt-2 sm:mt-0">
                                    <Button onClick={() => handleOpenModal(course)} color="yellow">
                                        ✏️ Editar
                                    </Button>
                                    <Button onClick={() => handleDelete(course.id)} color="red">
                                        🗑️ Eliminar
                                    </Button>
                                </div>
                            </motion.li>
                        ))}
                    </div>
                )}
                
                <CourseModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    course={currentCourse}
                    careers={careers} 
                    semesters={semesters} // 🚨 Pasar los semestres
                    fetchCourses={fetchCourses}
                />
            </main>
        </div>
    );
}

// --------------------------------------------------------------------------------
// MODAL PARA CREAR O EDITAR CURSOS: CourseModal
// --------------------------------------------------------------------------------
const CourseModal = ({ isOpen, onClose, course, careers, semesters, fetchCourses }) => {
    const [nombre, setNombre] = useState('');
    // ❌ ELIMINAMOS EL ESTADO DE 'codigo'
    const [careerId, setCareerId] = useState('');
    const [semesterId, setSemesterId] = useState(''); // 🚨 Estado para el Semestre
    const [isLoading, setIsLoading] = useState(false);
    const isEdit = !!course;

    useEffect(() => {
        if (course) {
            setNombre(course.nombre);
            // ❌ ELIMINAMOS LA INICIALIZACIÓN DE 'codigo'
            setCareerId(course.career ? String(course.career) : ''); 
            setSemesterId(course.semester ? String(course.semester) : ''); // 🚨 Inicializar semestre
        } else {
            setNombre('');
            // ❌ ELIMINAMOS LA LIMPIEZA DE 'codigo'
            setCareerId('');
            setSemesterId(''); // 🚨 Limpiar semestre
        }
    }, [course]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        const data = {
            nombre: nombre,
            // ❌ ELIMINAMOS 'codigo' DEL PAYLOAD
            career: careerId ? parseInt(careerId) : null, 
            semester: semesterId ? parseInt(semesterId) : null, // 🚨 Añadir el Semestre
        };

        try {
            const token = localStorage.getItem('access_token');
            const url = course ? `${ADMIN_COURSE_ENDPOINT}${course.id}/` : ADMIN_COURSE_ENDPOINT;
            const method = course ? axios.put : axios.post;

            await method(url, data, { headers: { Authorization: `Bearer ${token}` } });
            toast.success(`Curso ${course ? 'actualizado' : 'creado'} con éxito.`);
            
            fetchCourses();
            onClose();
        } catch (error) {
            console.error("Error in submission:", error.response?.data);
            const errorData = error.response?.data;
            let errorMsg = "Verifica los datos.";

            // Manejo de errores específicos
            if (errorData.nombre) errorMsg = `Nombre: ${errorData.nombre[0]}`;
            else if (errorData.career) errorMsg = `Carrera: ${errorData.career[0]}`;
            else if (errorData.semester) errorMsg = `Semestre: ${errorData.semester[0]}`;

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
                <h3 className="text-2xl font-bold mb-6 text-blue-200">{isEdit ? 'Editar Curso' : 'Crear Curso'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* Input Nombre */}
                    <div>
                        <label htmlFor="course-nombre" className="block text-sm font-medium text-blue-300">Nombre</label>
                        <input
                            type="text"
                            id="course-nombre"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                            required
                        />
                    </div>
                    
                    {/* ❌ ELIMINADO: Input Código */}

                    {/* Selector de Carrera */}
                    <div>
                        <label htmlFor="course-career" className="block text-sm font-medium text-blue-300">Carrera Asociada</label>
                        <select
                            id="course-career"
                            value={careerId}
                            onChange={(e) => setCareerId(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                            required 
                        >
                            <option value="" className="bg-[#2c3e50] text-white">Seleccione una Carrera</option>
                            {careers.map(career => (
                                <option key={career.id} value={career.id} className="bg-[#2c3e50] text-white">
                                    {career.nombre}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* 🚨 NUEVO: Selector de Semestre */}
                    <div>
                        <label htmlFor="course-semester" className="block text-sm font-medium text-blue-300">Semestre Asociado</label>
                        <select
                            id="course-semester"
                            value={semesterId}
                            onChange={(e) => setSemesterId(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                            required 
                        >
                            <option value="" className="bg-[#2c3e50] text-white">Seleccione un Semestre</option>
                            {semesters.map(semester => (
                                <option key={semester.id} value={semester.id} className="bg-[#2c3e50] text-white">
                                    {/* Muestra el nombre del semestre y el año (si lo tiene el objeto semestre) */}
                                    {semester.nombre} {semester.year_nombre ? `(${semester.year_nombre})` : ''} 
                                </option>
                            ))}
                        </select>
                    </div>
                    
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
// Componente auxiliar de Botón (Reutilizado para consistencia)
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