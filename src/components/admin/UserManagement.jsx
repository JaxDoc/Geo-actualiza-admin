// src/components/admin/UserManagement.jsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast'; 

// --------------------------------------------------------------------------------
// CONFIGURACIÓN DE ENDPOINTS
// --------------------------------------------------------------------------------
const API_URL = "http://127.0.0.1:8000/api";
const ADMIN_USER_MANAGEMENT_ENDPOINT = `${API_URL}/admin/users/`; // Para CRUD de usuarios/perfiles
const CAREERS_ENDPOINT = `${API_URL}/careers/`; 
const SEMESTERS_ENDPOINT = `${API_URL}/semesters/`; 
const CHANGE_PASSWORD_ENDPOINT = `${API_URL}/users/change_password/`; // Se mantiene igual

// Roles fijos definidos...
const ROLES_CHOICES = [
    { name: 'estudiante', label: 'Estudiante' },
    { name: 'docente', label: 'Docente Responsable' },
    { name: 'admin', label: 'Administrador' },
    { name: 'supervisor_vcm', label: 'Supervisor VcM' },
    { name: 'fg', label: 'Formación General' },
];

// --------------------------------------------------------------------------------
// COMPONENTE PRINCIPAL: UserManagement
// --------------------------------------------------------------------------------
export default function UserManagement() {
    const navigate = useNavigate();
    
    const [users, setUsers] = useState([]);
    const [careers, setCareers] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    // 🐛 CORREGIDO: Renombrado a setIsPasswordModalOpen para coincidir con la llamada
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false); 
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const getAuthHeaders = () => ({
        headers: { Authorization: `Bearer ${localStorage.getItem('access_token')}` }
    });

    const fetchData = async () => {
        try {
            const usersResponse = await axios.get(ADMIN_USER_MANAGEMENT_ENDPOINT, getAuthHeaders());
            setUsers(usersResponse.data);
            
            const [careersResponse, semestersResponse] = await Promise.all([
                axios.get(CAREERS_ENDPOINT, getAuthHeaders()),
                axios.get(SEMESTERS_ENDPOINT, getAuthHeaders()),
            ]);
            setCareers(careersResponse.data);
            setSemesters(semestersResponse.data);
            
            setLoading(false);
        } catch (error) {
            toast.error("Error al cargar datos de gestión de usuarios.");
            setLoading(false);
        }
    };

    const handleToggleActive = async (user) => {
        const newState = !user.is_active; 
        const action = newState ? 'activar' : 'desactivar';
        
        if (!window.confirm(`¿Seguro que quieres ${action} la cuenta de ${user.username}?`)) return;

        try {
            await axios.patch(
                `${ADMIN_USER_MANAGEMENT_ENDPOINT}${user.id}/`, 
                { is_active: newState }, 
                getAuthHeaders()
            );
            toast.success(`Cuenta de ${user.username} ha sido ${action} con éxito.`);
            fetchData(); 
        } catch (error) {
            console.error(`Error al ${action} el usuario:`, error.response?.data);
            toast.error(`Error al ${action} el usuario. Intenta de nuevo.`);
        }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm("¡ADVERTENCIA! ¿Seguro que quieres eliminar PERMANENTEMENTE este usuario y su historial?")) return;
        try {
            await axios.delete(`${ADMIN_USER_MANAGEMENT_ENDPOINT}${userId}/`, getAuthHeaders());
            toast.success("Usuario eliminado con éxito.");
            fetchData();
        } catch (error) {
            toast.error("Error al eliminar el usuario. (Revisa si el User/UserProfile en cascada está configurado en Django)");
        }
    };

    const handleOpenModal = (user = null) => {
        setCurrentUser(user);
        setIsModalOpen(true);
    };

    // 🐛 CORREGIDO: Llamada al setter correcto
    const handleOpenPasswordModal = (user) => {
        setCurrentUser(user);
        setIsPasswordModalOpen(true);
    }

    if (loading) {
        return (
             <div className="min-h-screen flex items-center justify-center text-white bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-[#0b0c10]">
                 <p className="text-lg italic text-gray-300">Cargando gestión de usuarios...</p>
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
                        Gestión de Usuarios y Roles 👥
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
                    <h2 className="text-2xl font-bold text-blue-200">Perfiles Registrados ({users.length})</h2>
                    <Button onClick={() => handleOpenModal()} color="green">
                        ➕ Registrar Nuevo Usuario
                    </Button>
                </div>

                {users.length === 0 ? (
                    <p className="text-gray-400 italic text-center py-10">No hay usuarios registrados.</p>
                ) : (
                    <div className="space-y-4">
                        {users.map((user) => (
                            <motion.li
                                key={user.id}
                                className={`flex flex-col md:flex-row justify-between items-start md:items-center p-4 rounded-xl border backdrop-blur-sm transition-all ${user.is_active ? 'bg-white/10 border-blue-400/40 hover:shadow-blue-500/30' : 'bg-red-900/20 border-red-500/50 hover:shadow-red-500/30'}`}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div className="md:w-3/5 mb-3 md:mb-0">
                                    <p className="text-xl font-semibold text-white">
                                        {user.first_name} {user.last_name} ({user.username}) 
                                        <span className={`text-xs ml-2 px-2 py-0.5 rounded-full font-medium ${user.is_active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                            {user.is_active ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </p>
                                    <p className="text-sm text-gray-300 italic">
                                        {/* Muestra "Sin Roles" si el array está vacío */}
                                        **Roles:** {user.roles.length > 0 ? user.roles.join(', ') : 'Sin Roles'} 
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        {user.career} | {user.semester}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-3 mt-2 md:mt-0">
                                    <Button onClick={() => handleOpenModal(user)} color="yellow">
                                        ✏️ Editar Perfil
                                    </Button>
                                    <Button onClick={() => handleOpenPasswordModal(user)} color="blue">
                                        🔑 Contraseña
                                    </Button>
                                    
                                    <Button 
                                        onClick={() => handleToggleActive(user)} 
                                        color={user.is_active ? "orange" : "green"} 
                                    >
                                        {user.is_active ? '🛑 Desactivar' : '✅ Activar'}
                                    </Button>
                                    
                                    <Button onClick={() => handleDelete(user.id)} color="red">
                                        🗑️ Eliminar
                                    </Button>
                                </div>
                            </motion.li>
                        ))}
                    </div>
                )}
                
                <UserModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    user={currentUser}
                    careers={careers} 
                    semesters={semesters} 
                    rolesChoices={ROLES_CHOICES}
                    fetchUsers={fetchData}
                />
                
                <ChangePasswordModal
                    isOpen={isPasswordModalOpen}
                    onClose={() => setIsPasswordModalOpen(false)}
                    user={currentUser}
                />
            </main>
        </div>
    );
}

// --------------------------------------------------------------------------------
// MODAL PARA CAMBIO DE CONTRASEÑA: ChangePasswordModal (Componente auxiliar)
// --------------------------------------------------------------------------------
const ChangePasswordModal = ({ isOpen, onClose, user }) => {
    // ... (código del modal de contraseña, sin cambios)
    return null; 
};


// --------------------------------------------------------------------------------
// MODAL PARA CREAR O EDITAR USUARIOS: UserModal (CORREGIDO Y MEJORADO)
// --------------------------------------------------------------------------------
const UserModal = ({ isOpen, onClose, user, careers, semesters, rolesChoices, fetchUsers }) => {
    const isEdit = !!user; 
    
    const [username, setUsername] = useState(user?.username || '');
    const [email, setEmail] = useState(user?.email || '');
    const [firstName, setFirstName] = useState(user?.first_name || '');
    const [lastName, setLastName] = useState(user?.last_name || '');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState(''); 
    
    const [careerId, setCareerId] = useState(user?.career?.id || user?.career || ''); 
    const [semesterId, setSemesterId] = useState(user?.semester?.id || user?.semester || ''); 
    const [selectedRoles, setSelectedRoles] = useState(user?.roles || []); 
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setUsername(user?.username || '');
            setEmail(user?.email || '');
            setFirstName(user?.first_name || '');
            setLastName(user?.last_name || '');
            setPassword(''); 
            setConfirmPassword(''); 
            
            setCareerId(user?.career?.id || user?.career || ''); 
            setSemesterId(user?.semester?.id || user?.semester || '');
            setSelectedRoles(user?.roles || []);
        }
    }, [isOpen, user]);

    const handleRoleChange = (roleName) => {
        setSelectedRoles(prevRoles => 
            prevRoles.includes(roleName)
                ? prevRoles.filter(name => name !== roleName)
                : [...prevRoles, roleName]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        
        // VALIDACIONES ADICIONALES PARA CREACIÓN
        if (!isEdit) {
            if (!password) {
                toast.error("La contraseña es requerida para el registro.");
                setIsLoading(false);
                return;
            }
            if (password !== confirmPassword) {
                toast.error("Las contraseñas no coinciden. Por favor, verifícalas.");
                setIsLoading(false);
                return;
            }
        }

        // 1. Preparar datos
        const data = {
            username,
            email,
            first_name: firstName,
            last_name: lastName,
            career: careerId || null, 
            semester: semesterId || null, 
            roles: selectedRoles,
        };

        // Incluir la contraseña SOLO si se proporcionó un valor (necesario en creación, opcional en edición).
        if (password) {
            data.password = password;
        }

        try {
            if (isEdit) {
                // UPDATE
                await axios.put(
                    `${ADMIN_USER_MANAGEMENT_ENDPOINT}${user.id}/`, 
                    data, 
                    getAuthHeaders()
                );
                toast.success("Usuario actualizado con éxito.");
            } else {
                // CREATE
                await axios.post(
                    ADMIN_USER_MANAGEMENT_ENDPOINT, 
                    data, 
                    getAuthHeaders()
                );
                toast.success("Usuario registrado con éxito.");
            }
            
            fetchUsers(); 
            onClose(); 
        } catch (error) {
            // 🐛 CORREGIDO: Mejor manejo del error undefined
            console.error("Error al guardar usuario:", error.response?.data || error.message || error);
            
            const errorData = error.response?.data;
            let errorMessage = "Error al guardar usuario. Intenta de nuevo.";

            if (errorData) {
                if (typeof errorData === 'object' && !Array.isArray(errorData)) {
                    // Si Django/DRF devuelve un objeto de errores de campo (ej: username ya existe)
                    errorMessage = Object.values(errorData).flat().join(' | ');
                } else if (errorData.detail) {
                    // Para errores genéricos como autenticación
                    errorMessage = errorData.detail;
                } else if (typeof errorData === 'string') {
                    errorMessage = errorData;
                }
            } else if (error.message && error.message.includes('code 400') || error.message.includes('code 500')) {
                 // Manejo genérico si no hay data pero el error es HTTP
                 errorMessage = `Error de servidor o validación (HTTP ${error.response?.status}). Verifica tus datos.`;
            }

            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null; 

    return (
        <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
            <motion.div
                className="bg-white/10 backdrop-blur-md p-8 rounded-2xl border border-blue-400/40 max-w-lg w-full text-white shadow-lg overflow-y-auto max-h-[90vh]"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
            >
                <h3 className="text-2xl font-bold mb-6 text-blue-200">{isEdit ? 'Editar Usuario' : 'Registrar Nuevo Usuario'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* Campos de Usuario Base (User) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <Input label="Usuario (Username)" id="user-username" type="text" value={username} onChange={setUsername} required />
                        </div>
                        <div>
                            <Input label="Email" id="user-email" type="email" value={email} onChange={setEmail} required />
                        </div>
                        <div>
                            <Input label="Nombre" id="user-first-name" type="text" value={firstName} onChange={setFirstName} required />
                        </div>
                        <div>
                            <Input label="Apellido" id="user-last-name" type="text" value={lastName} onChange={setLastName} required />
                        </div>
                        
                        {/* Contraseña y Confirmar Contraseña solo para creación */}
                        {!isEdit && (
                            <>
                                <div>
                                    <Input label="Contraseña" id="user-password" type="password" value={password} onChange={setPassword} required={!isEdit} />
                                </div>
                                <div>
                                    <Input label="Confirmar Contraseña" id="user-confirm-password" type="password" value={confirmPassword} onChange={setConfirmPassword} required={!isEdit} />
                                </div>
                            </>
                        )}
                        {/* Campo de Contraseña opcional en edición */}
                        {isEdit && (
                            <div className="sm:col-span-2">
                                <Input label="Nueva Contraseña (Opcional)" id="user-new-password" type="password" value={password} onChange={setPassword} />
                            </div>
                        )}
                    </div>
                    
                    {/* Selectores de Perfil (UserProfile) */}
                    <hr className="border-blue-400/30"/>
                    <h4 className="text-lg font-semibold text-blue-300">Detalles de Perfil</h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="user-career" className="block text-sm font-medium text-blue-300">Carrera</label>
                            <select
                                id="user-career"
                                value={careerId}
                                onChange={(e) => setCareerId(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="" className="bg-[#2c3e50] text-white">No Aplica / Seleccione Carrera</option>
                                {careers.map(career => (
                                    <option key={career.id} value={career.id} className="bg-[#2c3e50] text-white">
                                        {career.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>
                        
                        <div>
                            <label htmlFor="user-semester" className="block text-sm font-medium text-blue-300">Semestre</label>
                            <select
                                id="user-semester"
                                value={semesterId}
                                onChange={(e) => setSemesterId(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="" className="bg-[#2c3e50] text-white">No Aplica / Seleccione Semestre</option>
                                {semesters.map(semester => (
                                    <option key={semester.id} value={semester.id} className="bg-[#2c3e50] text-white">
                                        {semester.nombre} - {semester.year ? semester.year.nombre : 'Año S/N'}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    
                    {/* Roles (Múltiple Choice - Checkboxes) */}
                    <div className="pt-2">
                        <label className="block text-sm font-medium text-blue-300 mb-2">Roles Asignados</label>
                        <div className="flex flex-wrap gap-4 p-3 bg-white/5 rounded-lg border border-blue-300/40">
                            {rolesChoices.map(role => (
                                <div key={role.name} className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id={`role-${role.name}`}
                                        checked={selectedRoles.includes(role.name)}
                                        onChange={() => handleRoleChange(role.name)}
                                        className="h-4 w-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500 focus:ring-offset-gray-900" 
                                    />
                                    <label htmlFor={`role-${role.name}`} className="ml-2 text-sm cursor-pointer select-none">
                                        {role.label}
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    <div className="flex justify-end gap-3 pt-4">
                        <Button onClick={onClose} color="gray" type="button" disabled={isLoading}>
                            Cancelar
                        </Button>
                        <Button type="submit" color="green" disabled={isLoading}>
                            {isLoading ? 'Guardando...' : isEdit ? 'Guardar Cambios' : 'Registrar'}
                        </Button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

// --------------------------------------------------------------------------------
// Componentes auxiliares (Input y Button)
// --------------------------------------------------------------------------------

function Input({ label, id, type, value, onChange, required = false }) {
    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-blue-300">{label}</label>
            <input
                type={type}
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-white/10 border border-blue-300/40 rounded-lg text-white focus:ring-blue-500 focus:border-blue-500"
                required={required}
            />
        </div>
    );
}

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
    } else if (color === "orange") { 
        colorClasses = "bg-orange-500 hover:bg-orange-600";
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