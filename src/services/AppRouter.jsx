// src/services/AppRouter.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import RoleSelection from "../screens/auth/RoleSelection";
import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
import TeacherDashboard from "../screens/TeacherDashboard";
import StudentDashboard from "../screens/StudentDashboard";
import VCMMainDashboard from "../screens/VCMMainDashboard";
import SectionDetail from "../components/vcm/SectionDetail";
import SectionsTeacher from "../components/docente/SectionsTeacher";
import SectionData from "../components/docente/SectionData";
import UploadEvidence from "../components/estudiante/UploadEvidence";
import SectionsScreen from "../screens/SectionsScreen";
//  NUEVAS IMPORTACIONES DE ADMINISTRACIÓN
import AdminDashboard from '../screens/AdminDashboard'; 
import YearManagement from '../components/admin/YearManagement';
import SemesterManagement from '../components/admin/SemesterManagement';
import CareerManagement from '../components/admin/CareerManagement'; 
import CourseManagement from '../components/admin/CourseManagement'; 
import SectionManagement from '../components/admin/SectionManagement';
import UserManagement from '../components/admin/UserManagement';





export default function AppRouter() {
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("access_token");

    return (
        <Router>
        <Routes>
            {/* Rutas públicas */}
            <Route
            path="/"
            element={
                token ? (
                // Redirige automáticamente al dashboard según rol
                user.roles.includes("vcm") ? (
                    <Navigate to="/vcm-dashboard" replace />
                ) : user.roles.includes("docente") ? (
                    <Navigate to="/teacher-dashboard" replace />
                ) : (
                    <Navigate to="/student-dashboard" replace />
                )
                ) : (
                <RoleSelection />
                )
            }
            />
            <Route
            path="/login/:role"
            element={token ? <Navigate to="/" replace /> : <LoginScreen />}
            />
            <Route
            path="/register"
            element={token ? <Navigate to="/" replace /> : <RegisterScreen />}
            />

            {/* Rutas protegidas */}
            <Route
            path="/teacher-dashboard"
            element={
                <ProtectedRoute>
                <TeacherDashboard user={user} />
                </ProtectedRoute>
            }
            />
            <Route
                path="/sections"
                element={
                    <ProtectedRoute>
                    <SectionsTeacher user={user} />
                    </ProtectedRoute>
                }
                />

                <Route
                path="/sections/:id"
                element={
                    <ProtectedRoute>
                    <SectionData user={user} />
                    </ProtectedRoute>
                }
            />
            <Route
            path="/student-dashboard"
            element={
                <ProtectedRoute>
                <StudentDashboard user={user} />
                </ProtectedRoute>
            }
            />
            <Route
                path="/sections-screen"
                element={
                    <ProtectedRoute>
                        <SectionsScreen user={user} />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/upload-evidence"
                element={
                    <ProtectedRoute>
                        <UploadEvidence user={user} />
                    </ProtectedRoute>
                }
            />
            <Route
            path="/vcm-dashboard"
            element={
                <ProtectedRoute>
                <VCMMainDashboard user={user} />
                </ProtectedRoute>
            }
            />
            <Route
            path="/vcm/seccion/:id"
            element={
                <ProtectedRoute>
                <SectionDetail user={user} />
                </ProtectedRoute>
            }
            />
            {/*  NUEVAS RUTAS DE ADMINISTRACIÓN */}
    
            <Route path="/dashboard-admin" element={<AdminDashboard />}/>
            <Route path="/admin/years" element={<YearManagement />}/>
            <Route path="/admin/semesters" element={<SemesterManagement />}/>
            <Route path="/admin/careers" element={<CareerManagement />} />
            <Route path="/admin/courses" element={<CourseManagement />}/>
            <Route path="/admin/sections" element={<SectionManagement />} />
            <Route path="/admin/users" element={<UserManagement />} />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Router>
    );
}
