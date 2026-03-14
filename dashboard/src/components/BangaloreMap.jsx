import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Polyline, Popup, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { SUBSTATIONS, TRANSMISSION_LINES, CRITICAL_FACILITIES, BANGALORE_CENTER, BANGALORE_BOUNDS } from "../data/bangaloreData";

// Fix Leaflet default icon broken paths in Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const SEVERITY_COLOR = {
  low:      "#39FF14",
  medium:   "#FFB020",
  high:     "#FF3B3B",
  critical: "#FF3B3B",
};

const FACILITY_COLORS = {
  hospital:        "#00E5FF",
  military:        "#FFB020",
  water_treatment: "#3A86FF",
  residential:     "#39FF14",
};

const FACILITY_EMOJI = {
  hospital:        "🏥",
  military:        "🛡",
  water_treatment: "💧",
  residential:     "🏘",
};

// Animates map to fit bounds on load
function FitBounds() {
  const map = useMap();
  useEffect(() => {
    map.fitBounds(BANGALORE_BOUNDS, { padding: [20, 20] });
  }, [map]);
  return null;
}

export default function BangaloreMap({ substationData, emergencyMode, rerouteAnimation }) {
  const getStatus = (id) => substationData?.[id] || null;

  const getLineColor = (line) => {
    const fromStatus = getStatus(line.from);
    const toStatus   = getStatus(line.to);
    if (!fromStatus || !toStatus) return "#1E2A3A";

    // active reroute — highlight the reroute path in cyan
    if (rerouteAnimation?.active) {
      const { faultedId, rerouteTo } = rerouteAnimation;
      if ((line.from === faultedId || line.to === faultedId) && rerouteTo?.includes(line.from === faultedId ? line.to : line.from)) {
        return "#00E5FF";
      }
      if (line.from === faultedId || line.to === faultedId) return "#FF3B3B";
    }

    const worstSeverity = [fromStatus.severity, toStatus.severity].includes("critical") ? "critical"
      : [fromStatus.severity, toStatus.severity].includes("high") ? "high"
      : [fromStatus.severity, toStatus.severity].includes("medium") ? "medium"
      : "low";

    return SEVERITY_COLOR[worstSeverity] || "#3A86FF";
  };

  const getLineWeight = (line) => {
    if (line.kv >= 220) return 3;
    if (line.kv >= 110) return 2;
    return 1.5;
  };

  const getLineDash = (line) => {
    if (rerouteAnimation?.active) {
      const { faultedId, rerouteTo } = rerouteAnimation;
      if (rerouteTo?.includes(line.from === faultedId ? line.to : line.from) &&
          (line.from === faultedId || line.to === faultedId)) {
        return "8 4";
      }
    }
    return null;
  };

  return (
    <div style={{
      borderRadius: 12,
      overflow: "hidden",
      border: `1px solid ${emergencyMode ? "var(--red)" : "var(--border)"}`,
      height: 520,
      position: "relative",
    }}>
      {emergencyMode && (
        <div style={{
          position: "absolute", top: 12, left: "50%", transform: "translateX(-50%)",
          zIndex: 1000, background: "rgba(255,59,59,0.9)", color: "#fff",
          borderRadius: 6, padding: "6px 16px", fontSize: 12, fontWeight: 700,
          animation: "pulse-red 1.5s infinite",
        }}>
          ⚠ EMERGENCY MODE — CRITICAL INFRASTRUCTURE PRIORITY
        </div>
      )}

      <MapContainer
        center={[BANGALORE_CENTER.lat, BANGALORE_CENTER.lng]}
        zoom={12}
        style={{ height: "100%", width: "100%", background: "#0B0F1A" }}
        zoomControl={true}
        scrollWheelZoom={true}
      >
        <FitBounds />

        {/* Dark map tiles */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          maxZoom={19}
        />

        {/* Transmission lines */}
        {TRANSMISSION_LINES.map((line, i) => {
          const fromSub = SUBSTATIONS.find(s => s.id === line.from);
          const toSub   = SUBSTATIONS.find(s => s.id === line.to);
          if (!fromSub || !toSub) return null;
          const color = getLineColor(line);
          const dash  = getLineDash(line);
          return (
            <Polyline
              key={i}
              positions={[[fromSub.lat, fromSub.lng], [toSub.lat, toSub.lng]]}
              pathOptions={{
                color,
                weight: getLineWeight(line),
                opacity: 0.8,
                dashArray: dash,
              }}
            >
              <Tooltip sticky>
                {line.kv}kV line · {line.length_km}km<br />
                {fromSub.shortName} ↔ {toSub.shortName}
              </Tooltip>
            </Polyline>
          );
        })}

        {/* Critical facilities */}
        {CRITICAL_FACILITIES.map(f => {
          const dimmed = emergencyMode && !["hospital","military","water_treatment","residential"].includes(f.type);
          return (
            <CircleMarker
              key={f.id}
              center={[f.lat, f.lng]}
              radius={5}
              pathOptions={{
                color: FACILITY_COLORS[f.type],
                fillColor: FACILITY_COLORS[f.type],
                fillOpacity: dimmed ? 0.15 : 0.9,
                weight: 1,
              }}
            >
              <Tooltip permanent={false}>
                {FACILITY_EMOJI[f.type]} {f.name}<br />
                <span style={{ fontSize: 10 }}>Powered by: {SUBSTATIONS.find(s => s.id === f.poweredBy)?.shortName}</span>
              </Tooltip>
            </CircleMarker>
          );
        })}

        {/* Substation nodes */}
        {SUBSTATIONS.map(sub => {
          const data   = getStatus(sub.id);
          const color  = data ? SEVERITY_COLOR[data.severity] : "#3A86FF";
          const radius = sub.voltage_kv >= 220 ? 14 : sub.voltage_kv >= 110 ? 11 : 8;
          const isFaulted = rerouteAnimation?.active && rerouteAnimation.faultedId === sub.id;
          const isRerouting = rerouteAnimation?.active && rerouteAnimation.rerouteTo?.includes(sub.id);

          return (
            <CircleMarker
              key={sub.id}
              center={[sub.lat, sub.lng]}
              radius={radius}
              pathOptions={{
                color: isFaulted ? "#FF3B3B" : isRerouting ? "#00E5FF" : color,
                fillColor: isFaulted ? "#FF3B3B" : isRerouting ? "#00E5FF" : color,
                fillOpacity: 0.85,
                weight: isFaulted ? 3 : isRerouting ? 3 : 2,
              }}
            >
              <Tooltip permanent direction="top" offset={[0, -radius - 2]}>
                <span style={{ fontWeight: 700 }}>{sub.shortName}</span>
              </Tooltip>
              <Popup>
                <div style={{ minWidth: 200, fontFamily: "monospace", fontSize: 12 }}>
                  <strong>⚡ {sub.name}</strong><br />
                  <span style={{ color: "#888" }}>{sub.area} · {sub.voltage_kv}kV · {sub.capacity_mva} MVA</span><br /><br />
                  {data ? (
                    <>
                      <b>Status:</b> {data.severity?.toUpperCase()}<br />
                      <b>Fault:</b> {data.fault_type?.replace(/_/g, " ")}<br />
                      <b>Risk:</b> {(data.failure_probability * 100).toFixed(1)}%<br />
                      <b>Load:</b> {data.sensor_readings?.load_percent?.toFixed(1)}%<br />
                      <b>Temp:</b> {data.sensor_readings?.transformer_temp_c?.toFixed(1)}°C<br />
                      <b>Voltage:</b> {data.sensor_readings?.voltage_v?.toFixed(1)}V<br />
                      <b>Health:</b> {data.sensor_readings?.health_score?.toFixed(0)}/100
                    </>
                  ) : <span>Loading...</span>}
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* Legend */}
      <div style={{
        position: "absolute", bottom: 12, left: 12, zIndex: 1000,
        background: "rgba(11,15,26,0.92)", border: "1px solid var(--border)",
        borderRadius: 8, padding: "8px 12px", fontSize: 11,
      }}>
        <div style={{ color: "var(--text-muted)", marginBottom: 6, fontWeight: 600 }}>⚡ POWER — BESCOM Grid</div>
        {[["#39FF14","Normal"],["#FFB020","Warning"],["#FF3B3B","Critical"],["#00E5FF","Rerouting"]].map(([c,l]) => (
          <div key={l} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: c }} />
            <span style={{ color: "var(--text-muted)" }}>{l}</span>
          </div>
        ))}
        <div style={{ borderTop: "1px solid var(--border)", marginTop: 6, paddingTop: 6, color: "var(--text-muted)" }}>
          ● 220kV &nbsp; ● 110kV &nbsp; · 66kV
        </div>
      </div>
    </div>
  );
}
