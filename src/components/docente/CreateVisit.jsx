import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { getAccessToken } from "../../api/authApi";
import { motion } from "framer-motion";
import apiClient from "../../api/apiClient";
import "leaflet/dist/leaflet.css";
import "leaflet-draw";
import "leaflet-draw/dist/leaflet.draw.css";

export default function CreateVisit() {
    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [ubicacion, setUbicacion] = useState(null);
    const [geofence, setGeofence] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [suggestions, setSuggestions] = useState([]);
    const [errors, setErrors] = useState({});
    const [sections, setSections] = useState([]);
    const [selectedSections, setSelectedSections] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [pointLocked, setPointLocked] = useState(false); // 🔹 NUEVO: controla si el punto está bloqueado

    const mapContainerRef = useRef(null);
    const mapRef = useRef(null);
    const markerRef = useRef(null);
    const rectangleRef = useRef(null);
    const featureGroupRef = useRef(null);
    const searchTimeout = useRef(null);

    // 🔹 Cargar secciones protegidas con token
    useEffect(() => {
        const fetchSections = async () => {
            const token = getAccessToken();
            if (!token) return;

            try {
                const { data } = await apiClient.get("sections/", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setSections(data);
            } catch (err) {
                console.error("Error fetching sections:", err);
            }
        };
        fetchSections();
    }, []);

    // 🔹 Inicializar mapa con geocerca visible
    useEffect(() => {
        if (!mapContainerRef.current) return;

        const map = L.map(mapContainerRef.current).setView([-37.4747, -72.3535], 12);
        mapRef.current = map;

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "&copy; OpenStreetMap contributors",
        }).addTo(map);

        const marker = L.marker([-37.4747, -72.3535], { draggable: true }).addTo(map);
        markerRef.current = marker;

        const drawnItems = L.featureGroup().addTo(map);
        featureGroupRef.current = drawnItems;

        // 🔹 Render correcto
        setTimeout(() => map.invalidateSize(), 300);

        // 🔹 Convierte capa en WKT
        const layerToWKT = (layer) => {
            if (layer instanceof L.Rectangle || layer instanceof L.Polygon) {
                const coords = layer
                    .getLatLngs()[0]
                    .map((p) => `${p.lng} ${p.lat}`)
                    .join(", ");
                const first = layer.getLatLngs()[0][0];
                return `POLYGON((${coords}, ${first.lng} ${first.lat}))`;
            }
            return null;
        };

        const updateGeofence = (layer) => {
            const wkt = layerToWKT(layer);
            if (wkt) setGeofence(wkt);
        };

        const updateMarker = (lat, lon) => {
            const latlng = L.latLng(lat, lon);
            marker.setLatLng(latlng);
            map.setView(latlng, 13);
            setUbicacion(`POINT(${lon} ${lat})`);

            if (!rectangleRef.current) {
                const bounds = [
                    [lat - 0.005, lon - 0.005],
                    [lat + 0.005, lon + 0.005],
                ];
                const rect = L.rectangle(bounds, { color: "#00bfff", weight: 2 }).addTo(drawnItems);
                rectangleRef.current = rect;
                updateGeofence(rect);
            }
        };

        // 🔹 Control de dibujo
        const drawControl = new L.Control.Draw({
            draw: {
                rectangle: false,
                polygon: true,
                marker: false,
                circle: false,
                polyline: false,
                circlemarker: false,
            },
            edit: {
                featureGroup: drawnItems,
                remove: true,
            },
        });
        map.addControl(drawControl);

        // 🔹 Eventos de geocerca
        map.on(L.Draw.Event.CREATED, (e) => {
            drawnItems.clearLayers();
            const layer = e.layer;
            drawnItems.addLayer(layer);
            rectangleRef.current = layer;
            updateGeofence(layer);
        });

        map.on(L.Draw.Event.EDITED, (e) => {
            e.layers.eachLayer((layer) => updateGeofence(layer));
        });

        map.on(L.Draw.Event.DELETED, () => {
            rectangleRef.current = null;
            setGeofence(null);
        });

        // 🔹 Movimiento del marcador
        marker.on("dragend", (e) => {
            if (pointLocked) return; // 🔹 Evita mover el punto si está bloqueado
            const { lat, lng } = e.target.getLatLng();
            updateMarker(lat, lng);
        });

        // 🔹 Click en mapa
        map.on("click", (e) => {
            if (pointLocked) return; // 🔹 Bloquea clics
            updateMarker(e.latlng.lat, e.latlng.lng);
        });

        map.whenReady(() => updateMarker(-37.4747, -72.3535));

        return () => {
            map.off();
            map.remove();
        };
    }, [pointLocked]); // 🔹 Dependencia: cuando cambia el estado de bloqueo, se actualiza

    // 🔹 Bloquear / desbloquear punto
    const togglePointLock = () => {
        const marker = markerRef.current;
        if (!marker) return;
        const locked = !pointLocked;
        setPointLocked(locked);
        marker.dragging[locked ? "disable" : "enable"](); // 🔹 Activa/desactiva arrastre
    };

    // 🔹 Buscador
    const handleSearch = (e) => {
        const query = e.target.value;
        setSearchText(query);
        if (searchTimeout.current) clearTimeout(searchTimeout.current);

        if (query.length < 2) {
            setSuggestions([]);
            return;
        }

        searchTimeout.current = setTimeout(async () => {
            try {
                const res = await fetch(
                    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`
                );
                const data = await res.json();
                setSuggestions(data);
            } catch {
                setSuggestions([]);
            }
        }, 500);
    };

    const handleSelectSuggestion = (place) => {
        const lat = parseFloat(place.lat);
        const lon = parseFloat(place.lon);
        if (!markerRef.current || !mapRef.current || pointLocked) return; // 🔹 No mueve si está bloqueado

        markerRef.current.setLatLng([lat, lon]);
        mapRef.current.setView([lat, lon], 13);
        setUbicacion(`POINT(${lon} ${lat})`);
        setSearchText(place.display_name);
        setSuggestions([]);

        if (rectangleRef.current) {
            const bounds = [
                [lat - 0.005, lon - 0.005],
                [lat + 0.005, lon + 0.005],
            ];
            rectangleRef.current.setBounds(bounds);
        }
    };

    // 🔹 Envío del formulario
    const handleSubmit = async (e) => {
        e.preventDefault();
        const newErrors = {};
        if (!nombre.trim()) newErrors.nombre = true;
        if (!descripcion.trim()) newErrors.descripcion = true;
        if (!ubicacion) newErrors.ubicacion = true;
        if (!geofence) newErrors.geofence = true;
        if (selectedSections.length === 0) newErrors.sections = true;

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            setMessage("⚠️ Completa todos los campos obligatorios.");
            return;
        }

        setLoading(true);
        setMessage(null);

        try {
            await apiClient.post("visits/", {
                nombre,
                descripcion,
                ubicacion_wkt: ubicacion,
                geofence_wkt: geofence,
                sections: selectedSections,
            });
            setMessage("✅ Visita creada correctamente.");
            setNombre("");
            setDescripcion("");
            setSelectedSections([]);
            setSearchText("");
        } catch (error) {
            console.error(error);
            setMessage("❌ Error al crear la visita.");
        } finally {
            setLoading(false);
        }
    };

    // 🔹 Render
    return (
        <motion.div
            className="space-y-8 text-white"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
        >
            <h2 className="text-3xl font-bold text-center text-blue-300 drop-shadow-lg">
                Crear Nueva Visita
            </h2>

            <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-6 max-w-3xl mx-auto p-8 rounded-2xl bg-slate-800/60 border border-slate-600/40 shadow-md hover:shadow-blue-900/40 transition-all backdrop-blur-md"
            >
                {/* Campos de texto */}
                <div>
                    <label className="block text-sm font-semibold text-blue-200 mb-2">
                        Nombre <span className="text-red-400">*</span>
                    </label>
                    <input
                        value={nombre}
                        onChange={(e) => setNombre(e.target.value)}
                        className={`w-full p-3 rounded-lg bg-white/5 border ${
                            errors.nombre ? "border-red-500" : "border-white/20"
                        } text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50`}
                        placeholder="Ej: Visita a Empresa X - Semana 2"
                    />
                </div>

                <div>
                    <label className="block text-sm font-semibold text-blue-200 mb-2">
                        Descripción <span className="text-red-400">*</span>
                    </label>
                    <textarea
                        value={descripcion}
                        onChange={(e) => setDescripcion(e.target.value)}
                        className={`w-full p-3 rounded-lg bg-white/5 border ${
                            errors.descripcion ? "border-red-500" : "border-white/20"
                        } text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50`}
                        rows={3}
                        placeholder="Describe brevemente el propósito de la visita"
                    />
                </div>

                {/* Secciones */}
                <div>
                    <label className="block text-sm font-semibold text-blue-200 mb-2">
                        Selecciona las secciones <span className="text-red-400">*</span>
                    </label>
                    <select
                        multiple
                        value={selectedSections}
                        onChange={(e) =>
                            setSelectedSections(Array.from(e.target.selectedOptions, (opt) => opt.value))
                        }
                        className={`w-full p-3 rounded-lg bg-white/5 border ${
                            errors.sections ? "border-red-500" : "border-white/20"
                        } text-white focus:outline-none focus:ring-2 focus:ring-blue-400/50`}
                    >
                        {sections.map((s) => (
                            <option key={s.id} value={s.id}>
                                {s.course?.nombre} - {s.nombre}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Buscador */}
                <div className="relative z-[1000]">
                    <label className="block text-sm font-semibold text-blue-200 mb-2">
                        Buscar ubicación
                    </label>
                    <input
                        type="text"
                        placeholder="Ej: Concepción, Chile"
                        value={searchText}
                        onChange={handleSearch}
                        disabled={pointLocked}
                        className={`w-full p-3 rounded-lg bg-white/5 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 ${
                            pointLocked ? "opacity-60 cursor-not-allowed" : ""
                        }`}
                    />
                    {suggestions.length > 0 && !pointLocked && (
                        <div className="absolute bg-white text-black border rounded-lg max-h-40 overflow-y-auto w-full mt-1 shadow-lg z-[9999]">
                            {suggestions.map((place, i) => (
                                <div
                                    key={i}
                                    className="px-3 py-2 hover:bg-gray-200 cursor-pointer text-sm"
                                    onClick={() => handleSelectSuggestion(place)}
                                >
                                    {place.display_name}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Mapa + botón bloqueo */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-sm font-semibold text-blue-200">
                            Selecciona ubicación en el mapa <span className="text-red-400">*</span>
                        </label>
                        <button
                            type="button"
                            onClick={togglePointLock}
                            className={`px-3 py-1 text-sm rounded-md transition-all ${
                                pointLocked
                                    ? "bg-green-600 hover:bg-green-500"
                                    : "bg-red-600 hover:bg-red-500"
                            }`}
                        >
                            {pointLocked ? "🔒 Punto Bloqueado" : "🔓 Bloquear Punto"}
                        </button>
                    </div>

                    <div
                        ref={mapContainerRef}
                        className={`rounded-xl overflow-hidden border ${
                            errors.ubicacion || errors.geofence ? "border-red-500" : "border-white/20"
                        } shadow-md`}
                        style={{ height: "450px", position: "relative" }}
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="mt-3 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 transition-all font-semibold rounded-lg text-white shadow-lg hover:shadow-blue-500/30"
                >
                    {loading ? "Guardando..." : "Guardar Visita"}
                </button>

                {message && (
                    <p className="text-center text-sm font-medium text-blue-200 mt-2">{message}</p>
                )}
            </form>
        </motion.div>
    );
}
