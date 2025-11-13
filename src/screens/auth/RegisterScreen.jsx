import { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../../api/apiClient";
import { motion } from "framer-motion";

export default function RegisterScreen() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // 🔹 Convierte correo en nombre de usuario (ej: matias.beltran@inacapmail.cl → Matias Beltran)
    const generateUsername = (email) => {
        if (!email.includes("@")) return "";
        const namePart = email.split("@")[0];
        return namePart
        .split(".")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setSuccessMsg("");

        // Verificar campos vacíos
        if (!formData.email || !formData.password || !formData.confirmPassword) {
        setErrorMsg("Por favor, completa todos los campos obligatorios.");
        return;
        }

        if (formData.password !== formData.confirmPassword) {
        setErrorMsg("Las contraseñas no coinciden.");
        return;
        }

        const username = generateUsername(formData.email);
        if (!username) {
        setErrorMsg("Correo inválido. Asegúrate de ingresar un correo institucional de Inacap.");
        return;
        }

        try {
        setLoading(true);
        const response = await apiClient.post("register/", {
            username,
            email: formData.email,
            password: formData.password,
        });

        if (response.status === 201) {
            setSuccessMsg("Registro exitoso. Redirigiendo al login...");
            setTimeout(() => navigate("/login/estudiante"), 2000);
        }
        } catch (error) {
        const detail =
            error.response?.data?.detail ||
            error.response?.data?.error ||
            "Error al registrar usuario.";
        setErrorMsg(detail);
        } finally {
        setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black">
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-900 p-8 rounded-2xl shadow-2xl w-full max-w-md"
        >
            <h2 className="text-3xl font-semibold text-center text-white mb-6">
            Crear Cuenta
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <p className="text-gray-300 text-sm mb-1">
                Correo institucional (obligatorio)
                </p>
                <input
                type="email"
                name="email"
                placeholder="Ej: nombre.apellido@inacapmail.cl"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-gray-800 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p className="text-gray-500 text-xs mt-1">
                Tu nombre se generará automáticamente a partir del correo.
                </p>
            </div>

            <div>
                <p className="text-gray-300 text-sm mb-1">Contraseña (obligatoria)</p>
                <input
                type="password"
                name="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-gray-800 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>

            <div>
                <p className="text-gray-300 text-sm mb-1">
                Confirmar contraseña (obligatoria)
                </p>
                <input
                type="password"
                name="confirmPassword"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-gray-800 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
            </div>

            {errorMsg && (
                <p className="text-red-400 text-sm text-center">{errorMsg}</p>
            )}
            {successMsg && (
                <p className="text-green-400 text-sm text-center">{successMsg}</p>
            )}

            <button
                type="submit"
                disabled={loading}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md transition disabled:opacity-50"
            >
                {loading ? "Registrando..." : "Registrarse"}
            </button>
            </form>

            <p className="text-gray-400 text-center mt-4 text-sm">
            ¿Ya tienes una cuenta?{" "}
            <button
                onClick={() => navigate("/login/estudiante")}
                className="text-indigo-400 hover:text-indigo-300"
            >
                Inicia sesión
            </button>
            </p>
        </motion.div>
        </div>
    );
}
