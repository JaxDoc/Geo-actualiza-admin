// src/screens/dashboards/RoleBasedDashboard.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser } from "../../api/authApi";
import SectionsScreen from "../SectionsScreen";
import TeacherDashboard from "../TeacherDashboard";
// import AdminDashboard from "./AdminDashboard";
// import SupervisorDashboard from "./SupervisorDashboard";
// import FormacionDashboard from "./FormacionDashboard";


export default function RoleBasedDashboard() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUser = async () => {
        try {
            const data = await getCurrentUser(); // 🔹 Usa authApi.js
            console.log('Usuario autenticado:', data);
            setUser(data);
        } catch (err) {
            console.error('Error obteniendo usuario:', err);
            navigate('/'); // redirige si no hay sesión
        } finally {
            setLoading(false);
        }
        };
        fetchUser();
    }, [navigate]);

    if (loading) return <p className="text-white text-center mt-10">Cargando...</p>;

    if (!user?.roles?.length) {
        return <p className="text-red-500 text-center mt-10">No se pudo determinar el rol del usuario.</p>;
    }

    // 🔹 Coincide con tu modelo de roles del backend
    const rol = user.roles[0];

    switch (rol) {
        case 'estudiante':
        return <SectionsScreen user={user} />;
        case 'docente':
        return <TeacherDashboard user={user} />;
        default:
        return (
            <p className="text-red-500 text-center mt-10">
            Rol no reconocido: {rol}
            </p>
        );
    }
}