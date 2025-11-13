// src/services/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
    const token = localStorage.getItem("access_token");

    if (!token) {
        // Si no hay token, redirige a login
        return <Navigate to="/login" replace />;
    }

    return children;
}
