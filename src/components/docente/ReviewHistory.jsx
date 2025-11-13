import { useEffect, useState } from "react";
import apiClient from "../../api/apiClient";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function ReviewHistory() {
  const [evidences, setEvidences] = useState([]);
  const [loading, setLoading] = useState(true);

  const formatDate = (dateString, withTime = true) => {
    if (!dateString) return "—";
    const d = new Date(dateString);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    if (!withTime) return `${day}/${month}/${year}`;
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  useEffect(() => {
    const loadEvidences = async () => {
      try {
        const { data } = await apiClient.get("evidences/", {
          params: { estado: "aprobada,rechazada" },
        });

        const reviewed = data.filter(ev => ev.review !== null);
        setEvidences(reviewed);
      } catch (err) {
        console.error("Error cargando evidencias:", err);
        alert("❌ No se pudieron cargar las evidencias revisadas.");
      } finally {
        setLoading(false);
      }
    };
    loadEvidences();
  }, []);

  const initMap = (id, visita, evidencia, enGeofence) => {
    const container = document.getElementById(`map-${id}`);
    if (!container) return;

    if (container._leaflet_map) {
      container._leaflet_map.invalidateSize();
      return;
    }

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
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.featureGroup().addTo(map);

    if (visitaCoords) {
      L.circleMarker([visitaCoords[1], visitaCoords[0]], {
        color: "#1e3a8a",
        radius: 8,
        fillOpacity: 0.9,
      })
        .addTo(layerGroup)
        .bindPopup("📍 Visita");
    }

    if (evidenciaCoords) {
      L.circleMarker(evidenciaCoords, {
        color: enGeofence ? "#10b981" : "#ef4444",
        radius: 8,
        fillOpacity: 0.95,
      })
        .addTo(layerGroup)
        .bindPopup(enGeofence ? "✅ Dentro de la geocerca" : "❌ Fuera de la geocerca");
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
        }).addTo(layerGroup);
      } catch (e) {
        console.warn("Error dibujando geocerca:", e);
      }
    }

    if (layerGroup.getLayers().length)
      map.fitBounds(layerGroup.getBounds(), { padding: [20, 20] });

    // 🌙 Leyenda con fondo oscuro y texto coloreado (100% visible)
    const legend = L.control({ position: "bottomright" });
    legend.onAdd = function () {
      const div = L.DomUtil.create("div", "leaflet-control");
      div.innerHTML = `
        <div style="
          background-color: rgba(20, 25, 40, 0.9);
          color: #e5e7eb;
          padding: 8px 10px;
          border-radius: 8px;
          font-size: 12px;
          box-shadow: 0 2px 6px rgba(0,0,0,0.4);
        ">
          <div style="font-weight:600; text-align:center; margin-bottom:4px;">Leyenda</div>
          <div>🟦 Visita</div>
          <div>🟩 Evidencia (dentro)</div>
          <div>🟥 Evidencia (fuera)</div>
          <div">⬜ Geocerca</div>
        </div>
      `;
      return div;
    };
    legend.addTo(map);

    container._leaflet_map = map;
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
        No hay evidencias revisadas.
      </div>
    );

  return (
    <div className="max-w-7xl mx-auto p-6 flex flex-col gap-6">
      <div className="flex justify-center items-center mb-6">
        <h1 className="text-3xl font-bold text-blue-400">Historial de Revisiones Hechas</h1>
      </div>

      {evidences.map((ev) => {
        const visita = ev.visita || {};
        const ubicVisita = visita?.ubicacion?.coordinates;
        const ubicFoto = ev?.ubicacion_foto;

        return (
          <details
            key={ev.id}
            className={`bg-slate-800/70 border ${
              ev.estado === "aprobada" ? "border-green-400/60" : "border-red-400/60"
            } rounded-2xl shadow-lg p-5 hover:shadow-blue-900/40 transition-all duration-300`}
            onToggle={(e) => {
              if (e.target.open) {
                initMap(ev.id, ev.visita, ev, ev.en_geofence);
              }
            }}
          >
            <summary className="cursor-pointer bg-slate-700/80 px-5 py-3 flex justify-between items-center font-semibold rounded-xl text-blue-100 hover:bg-slate-700/90 transition">
              <div>
                Evidencia #{ev.id} - Visita: {visita.nombre || "Sin visita"} (ID #{visita.id || "—"})
              </div>
              <span>{ev.estado === "aprobada" ? "✅" : "❌"}</span>
            </summary>

            <div className="p-5 flex flex-col md:flex-row gap-5 bg-slate-700/60 rounded-xl mt-3">
              <div className="md:w-1/3 flex flex-col gap-3">
                {ev.foto ? (
                  <img
                    src={ev.foto}
                    alt="Evidencia"
                    className="w-full h-56 rounded-2xl object-cover border border-slate-600 shadow-md"
                  />
                ) : (
                  <div className="w-full h-56 rounded-2xl bg-slate-600/50 flex items-center justify-center text-gray-400">
                    Sin foto
                  </div>
                )}
              </div>

              <div className="flex-1 flex flex-col gap-3 text-gray-200">
                <h2 className="text-lg font-semibold text-blue-300">Detalles de la Evidencia</h2>
                <p><strong>Subido por:</strong> {ev.group_member?.user?.username || "—"}</p>
                <p className="text-sm text-gray-300"><strong>Sección:</strong> {ev.section_name || "—"}</p>
                <p className="text-sm text-gray-300"><strong>Grupo:</strong> {ev.group_name || "—"}</p>
                <p><strong>Fecha visita:</strong> {formatDate(visita.fecha_visita)}</p>
                <p><strong>Fecha evidencia:</strong> {formatDate(ev.tomado_en)}</p>
                <p>
                  <strong>Ubicación evidencia:</strong>{" "}
                  {ubicFoto
                    ? `Lat: ${ubicFoto.y || ubicFoto.coordinates?.[1]}, Lon: ${ubicFoto.x || ubicFoto.coordinates?.[0]}`
                    : "No registrada"}
                </p>
                {ubicVisita && (
                  <p>
                    <strong>Ubicación visita:</strong> Lat: {ubicVisita[1]}, Lon: {ubicVisita[0]}
                  </p>
                )}
                <p><strong>Geocerca:</strong> {visita.geofence ? "Definida" : "No definida"}</p>
                <p>
                  <strong>Resultado:</strong>{" "}
                  {ev.en_geofence ? (
                    <span className="text-green-400">Dentro de geocerca</span>
                  ) : (
                    <span className="text-red-400">Fuera de geocerca</span>
                  )}
                </p>

                {ev.review && (
                  <div
                    className={`p-4 rounded-md mt-3 border-l-4 ${
                      ev.review.validado
                        ? "border-green-500 bg-green-800/30"
                        : "border-red-500 bg-red-800/30"
                    }`}
                  >
                    <h2 className="text-lg font-semibold text-blue-300">Resultado de la Revisión</h2>
                    <p><strong>Estado:</strong> {ev.review.validado ? "Validado" : "No Validado"}</p>
                    <p><strong>Revisado por:</strong> {ev.review?.docente?.username || "—"}</p>
                    <p><strong>Fecha revisión:</strong> {formatDate(ev.review.fecha_revision)}</p>
                    <p><strong>Comentarios:</strong> {ev.review.comentarios || "(Sin comentarios)"}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 p-5">
              <div id={`map-${ev.id}`} className="w-full h-72 rounded-xl border border-slate-600/50" />
            </div>
          </details>
        );
      })}
    </div>
  );
}
