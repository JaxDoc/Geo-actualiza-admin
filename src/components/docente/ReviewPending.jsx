import { useEffect, useState } from "react";
import apiClient from "../../api/apiClient";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function ReviewPending({ filters }) {
  const [evidences, setEvidences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState({});
  const [processing, setProcessing] = useState(false);
  const [decisions, setDecisions] = useState({}); // { [evidenceId]: "approved" | "rejected" }

  // 🧭 Formatear fechas
  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const d = new Date(dateString);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  // Cargar evidencias pendientes
  useEffect(() => {
    const loadEvidences = async () => {
      setLoading(true);
      try {
        const { data } = await apiClient.get("evidences/pendientes/", {
          params: {
            career: filters.career || undefined,
            section: filters.section || undefined,
            visit: filters.visit || undefined,
          },
        });
        setEvidences(data);
      } catch (err) {
        console.error("Error cargando evidencias:", err);
        alert("❌ No se pudieron cargar las evidencias pendientes.");
      } finally {
        setLoading(false);
      }
    };
    loadEvidences();
  }, [filters]);
  

  // Inicializar mapa
  const initMap = (id, visita, evidencia, en_geofence) => {
    const container = document.getElementById(`map-${id}`);
    if (!container || container._leaflet_map) return;

    const visitaCoords = visita?.ubicacion?.coordinates;
    const evidenciaCoords = evidencia?.ubicacion_foto
      ? [
          evidencia.ubicacion_foto.coordinates
            ? evidencia.ubicacion_foto.coordinates[1]
            : evidencia.ubicacion_foto.y,
          evidencia.ubicacion_foto.coordinates
            ? evidencia.ubicacion_foto.coordinates[0]
            : evidencia.ubicacion_foto.x,
        ]
      : null;

    const center = visitaCoords
      ? [visitaCoords[1], visitaCoords[0]]
      : evidenciaCoords || [-33.45, -70.66];

    const map = L.map(container).setView(center, 15);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);

    const group = L.featureGroup().addTo(map);

    if (visitaCoords) {
      L.circleMarker([visitaCoords[1], visitaCoords[0]], {
        color: "#1e3a8a",
        radius: 8,
        fillOpacity: 0.9,
      })
        .addTo(group)
        .bindPopup("📍 Ubicación de la Visita");
    }

    if (evidenciaCoords) {
      L.circleMarker(evidenciaCoords, {
        color: en_geofence ? "#10b981" : "#ef4444",
        radius: 8,
        fillOpacity: 0.95,
      })
        .addTo(group)
        .bindPopup(
          en_geofence
            ? "✅ Evidencia dentro de la geocerca"
            : "❌ Evidencia fuera de la geocerca"
        );
    }

    if (visita?.geofence) {
      try {
        let geo = visita.geofence;
        if (typeof geo === "string") geo = JSON.parse(geo);
        L.geoJSON(geo, {
          color: "#3b82f6",
          fillColor: "#3b82f6",
          fillOpacity: 0.15,
          weight: 2,
        }).addTo(group);
      } catch (e) {
        console.warn("Error dibujando geocerca:", e);
      }
    }

    if (group.getLayers().length) {
      map.fitBounds(group.getBounds(), { padding: [20, 20] });
    } else {
      map.setView(center, 15);
    }

    container._leaflet_map = map;
  };

  useEffect(() => {
    evidences.forEach((ev) => {
      setTimeout(() => {
        initMap(ev.id, ev.visita, ev, ev.en_geofence);
      }, 300);
    });
  }, [evidences]);

  const handleDecisionChange = (id, decision) => {
    setDecisions((prev) => ({ ...prev, [id]: decision }));
  };

  // 🚀 Enviar revisión
  const handleSubmitReview = async (e, evidenceId) => {
    e.preventDefault();
    const decision = decisions[evidenceId];
    if (!decision) {
      alert("Por favor, marca si la evidencia está aprobada o rechazada.");
      return;
    }

    const payload = {
      evidencia: evidenceId,
      validado: decision === "approved",
      rechazada: decision === "rejected",
      comentarios: comments[evidenceId] || "",
    };

    setProcessing(true);
    try {
      await apiClient.post("reviews/", payload);
      alert("✅ Revisión guardada correctamente.");
      setEvidences((prev) => prev.filter((ev) => ev.id !== evidenceId));
    } catch (err) {
      console.error("Error guardando revisión:", err);
      alert("❌ Error al guardar la revisión.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading)
    return (
      <div className="text-center text-gray-400 italic mt-10">
        Cargando evidencias...
      </div>
    );

  if (!evidences.length)
    return (
      <div className="text-center text-gray-400 italic mt-10">
        No hay evidencias pendientes.
      </div>
    );

  return (
    <div className="container mx-auto p-4 flex flex-col gap-6">
      <h1 className="text-3xl font-semibold text-blue-400 text-center mb-4">
        Panel de Revisión de Evidencias
      </h1>

      {evidences.map((ev) => {
        const visita = ev.visita || {};
        const ubicVisita = visita?.ubicacion?.coordinates;
        const ubicFoto = ev?.ubicacion_foto;

        return (
          <div
            key={ev.id}
            className="bg-slate-800/60 border border-slate-600/40 rounded-2xl p-5 shadow-md hover:shadow-blue-900/40 transition-all"
          >
            <div className="flex flex-col md:flex-row justify-between gap-6">
              <div className="flex-1 space-y-1">
                <h3 className="text-lg font-semibold text-blue-300 mb-2">
                  {visita.nombre || "Sin visita"} — Ev. #{ev.id} — Subido por: {ev.group_member?.user?.username || "—"}
                </h3>
                <p className="text-sm text-gray-300">
                  <strong>Sección:</strong> {ev.section_name || "—"}
                </p>
                <p className="text-sm text-gray-300">
                  <strong>Grupo:</strong> {ev.group_name || "—"}
                </p>
                <p className="text-sm text-gray-300">
                  <strong>Fecha de visita:</strong> {formatDate(visita.fecha_visita)}
                </p>
                <p className="text-sm text-gray-300">
                  <strong>Fecha evidencia:</strong> {formatDate(ev.tomado_en)}
                </p>
                <p className="text-sm text-gray-300">
                  <strong>Ubicación evidencia:</strong>{" "}
                  {ubicFoto
                    ? `Lat: ${ubicFoto.y || ubicFoto.coordinates?.[1]}, Lon: ${
                        ubicFoto.x || ubicFoto.coordinates?.[0]
                      }`
                    : "No registrada"}
                </p>
                {ubicVisita && (
                  <p className="text-sm text-gray-300">
                    <strong>Ubicación visita:</strong> Lat: {ubicVisita[1]}, Lon: {ubicVisita[0]}
                  </p>
                )}
                <p className="text-sm text-gray-300">
                  <strong>Geocerca:</strong> {visita.geofence ? "Definida" : "No definida"}
                </p>
                <p className="text-sm text-gray-300">
                  <strong>Resultado:</strong>{" "}
                  {ev.en_geofence ? (
                    <span className="text-green-400">Dentro de geocerca</span>
                  ) : (
                    <span className="text-red-400">Fuera de geocerca</span>
                  )}
                </p>

                <form
                  onSubmit={(e) => handleSubmitReview(e, ev.id)}
                  className="mt-4 pt-4 border-t border-slate-700/60"
                >
                  <div className="flex gap-4 items-center mb-3">
                    <label className="flex items-center gap-2 cursor-pointer text-gray-200">
                      <input
                        type="radio"
                        name={`review-${ev.id}`}
                        value="approved"
                        checked={decisions[ev.id] === "approved"}
                        onChange={() => handleDecisionChange(ev.id, "approved")}
                        className="form-radio h-4 w-4 text-green-500 bg-slate-700 border-slate-600 focus:ring-green-500"
                      />
                      ✅ Aprobada
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-gray-200">
                      <input
                        type="radio"
                        name={`review-${ev.id}`}
                        value="rejected"
                        checked={decisions[ev.id] === "rejected"}
                        onChange={() => handleDecisionChange(ev.id, "rejected")}
                        className="form-radio h-4 w-4 text-red-500 bg-slate-700 border-slate-600 focus:ring-red-500"
                      />
                      ❌ Rechazada
                    </label>
                  </div>

                  <textarea
                    placeholder="Comentario del docente (opcional)..."
                    value={comments[ev.id] || ""}
                    onChange={(e) =>
                      setComments((prev) => ({
                        ...prev,
                        [ev.id]: e.target.value,
                      }))
                    }
                    className="w-full mt-3 bg-slate-700/50 text-gray-100 border border-slate-600 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />

                  <button
                    type="submit"
                    disabled={processing || !decisions[ev.id]}
                    className="w-full mt-3 px-4 py-2 bg-blue-600/50 border border-blue-500/60 text-blue-200 rounded-lg hover:bg-blue-600/70 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Guardar Revisión
                  </button>
                </form>
              </div>

              <div className="md:w-1/3">
                {ev.foto ? (
                  <img
                    src={ev.foto}
                    alt="Evidencia"
                    className="w-full h-56 rounded-xl object-cover border border-slate-600/60 shadow-md"
                  />
                ) : (
                  <div className="w-full h-56 rounded-xl bg-slate-700/40 flex items-center justify-center text-gray-400">
                    Sin foto
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4">
              <div
                id={`map-${ev.id}`}
                className="w-full h-72 rounded-xl border border-slate-600/40"
              />
              <div className="map-legend mt-2 flex flex-wrap gap-4 text-sm text-gray-300">
                <span>🟦 Visita</span>
                <span>🟩 Evidencia (dentro)</span>
                <span>🟥 Evidencia (fuera)</span>
                <span>⬜ Geocerca</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
