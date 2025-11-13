import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import apiClient from "../../api/apiClient";

export default function UploadEvidence() {
    const navigate = useNavigate();
    const location = useLocation();
    const mapRef = useRef(null);
    const mapContainerRef = useRef(null);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    const studentId = location.state?.studentId;
    const section = location.state?.section;

    const [photo, setPhoto] = useState(null);
    const [preview, setPreview] = useState(null);
    const [position, setPosition] = useState(null);
    const [description, setDescription] = useState("");
    const [saving, setSaving] = useState(false);
    const [visits, setVisits] = useState([]);
    const [selectedVisit, setSelectedVisit] = useState(null);

    const [user, setUser] = useState(null);
    const [group, setGroup] = useState(null);

    const [validationError, setValidationError] = useState(false);

    const [cameraStream, setCameraStream] = useState(null);
    const [facingMode, setFacingMode] = useState("environment"); // trasera por defecto

    // === Inicializar mapa y obtener ubicación ===
    useEffect(() => {
        const defaultCoords = [-33.45, -70.66];

        const initMap = (coords) => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
            try {
                const map = L.map(mapContainerRef.current).setView(coords, 15);
                mapRef.current = map;

                L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                    maxZoom: 19,
                    attribution: "&copy; OpenStreetMap contributors",
                }).addTo(map);

                L.marker(coords).addTo(map);
            } catch (e) {
                if (!e.message.includes("Map container is already initialized.")) {
                    console.error(e);
                }
            }
        };

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const coords = [pos.coords.latitude, pos.coords.longitude];
                    setPosition(coords);
                    initMap(coords);
                },
                () => initMap(defaultCoords)
            );
        } else {
            initMap(defaultCoords);
        }

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, []);

    // === Obtener usuario logueado y grupo ===
    useEffect(() => {
        const fetchUserAndGroup = async () => {
            try {
                const { data: userData } = await apiClient.get("/users/me/");
                setUser(userData);

                const { data: groupData } = await apiClient.get(
                    `/groups/?student=${userData.id}&section=${section?.id}`
                );
                if (groupData.length > 0) {
                    setGroup(groupData[0]);
                } else {
                    alert("⚠️ No estás asignado a ningún grupo en esta sección.");
                }
            } catch (error) {
                console.error("Error obteniendo grupo:", error);
            }
        };
        if (section?.id) fetchUserAndGroup();
    }, [section]);

    // === Cargar visitas ===
    useEffect(() => {
        const fetchVisits = async () => {
            try {
                const { data } = await apiClient.get(`/visits/?section=${section?.id}`);
                setVisits(data);
            } catch (error) {
                console.error("Error cargando visitas:", error);
            }
        };
        if (section?.id) fetchVisits();
    }, [section]);

    // === Manejo de foto desde archivo ===
    const handlePhotoChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // 🛑 Validar tamaño máximo de 2 MB
        if (file.size > 2 * 1024 * 1024) {
            alert("⚠️ La imagen supera el límite de 2 MB. Por favor, selecciona una más liviana.");
            e.target.value = ""; // limpia el input
            return;
        }

        const img = new Image();
        img.onload = () => {
            const canvas = canvasRef.current;
            const size = Math.min(img.width, img.height);
            canvas.width = size;
            canvas.height = size;

            const ctx = canvas.getContext("2d");
            ctx.drawImage(
                img,
                (img.width - size) / 2,
                (img.height - size) / 2,
                size,
                size,
                0,
                0,
                size,
                size
            );

            canvas.toBlob((blob) => {
                const fileJPG = new File([blob], "evidencia.jpg", { type: "image/jpeg" });
                setPhoto(fileJPG);
                setPreview(URL.createObjectURL(fileJPG));
            }, "image/jpeg", 0.9);
        };
        img.src = URL.createObjectURL(file);
    };

    // === Cámara ===
    const startCamera = async () => {
        stopCamera();
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode },
            });
            setCameraStream(stream);
        } catch (err) {
            console.error("Error al iniciar cámara:", err);
            alert("No se pudo acceder a la cámara.");
        }
    };

    useEffect(() => {
        if (cameraStream && videoRef.current) {
            videoRef.current.srcObject = cameraStream;
        }
    }, [cameraStream]);

    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach((track) => track.stop());
            setCameraStream(null);
        }
    };

    const capturePhoto = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas) return;

        const size = Math.min(video.videoWidth, video.videoHeight);
        canvas.width = size;
        canvas.height = size;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(
            video,
            (video.videoWidth - size) / 2,
            (video.videoHeight - size) / 2,
            size,
            size,
            0,
            0,
            size,
            size
        );

        canvas.toBlob((blob) => {
            const fileJPG = new File([blob], "captura.jpg", { type: "image/jpeg" });
            setPhoto(fileJPG);
            setPreview(URL.createObjectURL(fileJPG));
        }, "image/jpeg", 0.9);

        stopCamera();
    };

    const toggleCamera = () => {
        setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
        startCamera();
    };

    // === Validación de bordes ===
    const getBorderClass = (field) => {
        if (validationError) {
            switch (field) {
                case "visit":
                    return selectedVisit ? "border-white/20" : "border-red-500 focus:ring-red-500";
                case "photo":
                    return photo ? "border-white/20" : "border-red-500 focus:ring-red-500";
                case "position":
                    return position ? "border-white/20" : "border-red-500 focus:ring-red-500";
                case "group":
                    return group ? "border-white/20" : "border-red-500 focus:ring-red-500";
                default:
                    return "border-white/20";
            }
        }
        return "border-white/20";
    };

    // === Enviar evidencia ===
    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError(false);

        if (!photo || !position || !selectedVisit || !group) {
            setValidationError(true);
            alert("⚠️ Por favor, completa todos los campos obligatorios (*).");
            return;
        }

        const [lat, lng] = position;

        const formData = new FormData();
        formData.append("group_member", group.id);
        formData.append("visit", selectedVisit);
        formData.append("foto", photo);
        formData.append("descripcion", description);
        formData.append("ubicacion_foto", `POINT(${lng} ${lat})`);

        setSaving(true);
        try {
            await apiClient.post("/evidences/", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            alert("✅ Evidencia subida correctamente.");
            navigate(-1);
        } catch (error) {
            console.error("Error al subir evidencia:", error.response?.data || error);
            alert("❌ No se pudo subir la evidencia. Revisa los datos e inténtalo de nuevo.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#355c7d] via-[#2c3e50] to-black text-white p-6 sm:p-10">
            <Header navigate={navigate} section={section} />

            <motion.div
                className="max-w-4xl mx-auto space-y-10"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
            >
                <GlassCard title="📸 Subir Evidencia de Visita">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {!group && (
                            <Alert color="red">
                                ❌ **ERROR:** No estás asignado a un grupo. No puedes subir evidencia.
                            </Alert>
                        )}

                        {/* --- VISITA --- */}
                        <div>
                            <label className="block mb-2 font-semibold text-blue-300">
                                Selecciona una Visita <span className="text-red-400">*</span>
                            </label>
                            <select
                                className={`w-full bg-white/10 border ${getBorderClass(
                                    "visit"
                                )} rounded-lg p-3 text-white/80 font-medium shadow-inner 
                                focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all
                                [&>option]:bg-[#1e2a38]/90 [&>option]:text-white [&>option]:font-medium [&>option]:p-2`}
                                value={selectedVisit ?? ""}
                                onChange={(e) => setSelectedVisit(e.target.value)}
                                required
                            >
                                <option value="">-- Visitas Disponibles --</option>
                                {visits.map((v) => (
                                    <option key={v.id} value={v.id}>
                                        {v.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* --- DESCRIPCIÓN (Opcional) --- */}
                        <div>
                            <label className="block mb-2 font-semibold text-blue-300">
                                Descripción (opcional)
                            </label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows="3"
                                placeholder="Escribe una breve descripción (máx 255 caracteres)..."
                                maxLength={255}
                                className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
                            />
                        </div>

                        {/* --- FOTO --- */}
                        <div>
                            <label className="block mb-2 font-semibold text-blue-300">
                                Foto <span className="text-red-400">*</span>
                            </label>
                            <p className="text-sm text-gray-300 mb-2 italic">
                                📷 Límite máximo permitido: <span className="text-blue-300 font-semibold">2 MB</span>
                            </p>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoChange}
                                className={`w-full bg-white/10 border ${getBorderClass(
                                    "photo"
                                )} rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-400`}
                            />

                            {preview && (
                                <img
                                    src={preview}
                                    alt="Preview"
                                    className="mt-4 w-64 h-64 object-cover rounded-xl shadow-lg"
                                />
                            )}
                            <div className="mt-2 flex gap-2">
                                <button
                                    type="button"
                                    onClick={startCamera}
                                    className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg"
                                >
                                    📷 Abrir Cámara
                                </button>
                                <button
                                    type="button"
                                    onClick={toggleCamera}
                                    className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg"
                                >
                                    🔄 Alternar Cámara
                                </button>
                                <button
                                    type="button"
                                    onClick={capturePhoto}
                                    className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg"
                                >
                                    📸 Capturar Foto
                                </button>
                            </div>
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className={`mt-4 w-64 h-64 object-cover rounded-xl shadow-lg ${
                                    cameraStream ? "" : "hidden"
                                }`}
                            ></video>
                            <canvas ref={canvasRef} style={{ display: "none" }}></canvas>
                        </div>

                        {/* --- MAPA --- */}
                        <div>
                            <label className="block mb-2 font-semibold text-blue-300">
                                Ubicación actual <span className="text-red-400">*</span>
                            </label>
                            <div
                                ref={mapContainerRef}
                                id="map"
                                className={`h-64 w-full rounded-xl border ${getBorderClass(
                                    "position"
                                )}`}
                            ></div>
                            {position ? (
                                <p className="text-sm text-green-300 mt-2">
                                    📍 Lat: {position[0].toFixed(5)}, Lng:{" "}
                                    {position[1].toFixed(5)}
                                </p>
                            ) : (
                                <p className="text-sm text-yellow-300 mt-2">
                                    Obteniendo ubicación... (Requiere permiso de
                                    geolocalización)
                                </p>
                            )}
                        </div>

                        {validationError && (
                            <Alert color="red">
                                **¡Faltan datos!** Asegúrate de haber seleccionado
                                una Visita, una Foto y que la Ubicación se haya
                                obtenido correctamente.
                            </Alert>
                        )}

                        {/* --- BOTÓN --- */}
                        <div className="flex justify-center">
                            <Button color="green" disabled={saving || !group}>
                                {saving ? "Subiendo..." : "📤 Enviar Evidencia"}
                            </Button>
                        </div>
                    </form>
                </GlassCard>
            </motion.div>
        </div>
    );
}

// --- Componentes auxiliares ---
function Header({ navigate, section }) {
    return (
        <header className="flex flex-col sm:flex-row items-center justify-between mb-10 max-w-4xl mx-auto gap-4 sm:gap-0">
            <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                    Subir Evidencia
                </h1>
                <p className="text-blue-300 mt-1 font-medium">
                    {section?.course?.nombre ?? "Asignatura"}
                </p>
            </div>
            <div className="flex gap-3">
                <Button onClick={() => navigate(-1)} color="blue">
                    Volver
                </Button>
            </div>
        </header>
    );
}

function GlassCard({ title, children }) {
    return (
        <motion.div
            className="p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/20 shadow-lg hover:shadow-2xl transition-all"
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
        >
            {title && <h2 className="text-2xl font-semibold mb-4">{title}</h2>}
            {children}
        </motion.div>
    );
}

function Button({ onClick, color = "blue", children, disabled }) {
    const colorClasses =
        color === "green"
            ? "bg-green-600 hover:bg-green-700"
            : "bg-blue-600 hover:bg-blue-700";
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`${colorClasses} px-5 py-2 rounded-lg font-semibold transition-transform hover:scale-105 disabled:opacity-60`}
        >
            {children}
        </button>
    );
}

function Alert({ color = "yellow", children }) {
    const colors = {
        yellow: "bg-yellow-400/20 border-yellow-500 text-yellow-200",
        red: "bg-red-400/20 border-red-500 text-red-200",
        blue: "bg-blue-400/20 border-blue-500 text-blue-200",
    }[color];
    return <div className={`p-4 rounded-lg border font-medium text-center ${colors}`}>{children}</div>;
}
