import { Zap, Thermometer, Activity, AlertTriangle, Shield } from "lucide-react";
import BangaloreMap from "../components/BangaloreMap";
import StatCard from "../components/StatCard";
import AlertPanel from "../components/AlertPanel";
import RiskGauge from "../components/RiskGauge";
import { SUBSTATIONS } from "../data/bangaloreData";

export default function Dashboard({ substationData, alerts, emergencyMode, rerouteAnimation, onInjectFault }) {
  const active = Object.values(substationData || {});
  const criticalCount = active.filter(z => z.severity === "critical" || z.severity === "high").length;
  const avgLoad = active.length
    ? (active.reduce((s, z) => s + (z.sensor_readings?.load_percent || 0), 0) / active.length).toFixed(1)
    : 0;
  const avgTemp = active.length
    ? (active.reduce((s, z) => s + (z.sensor_readings?.transformer_temp_c || 0), 0) / active.length).toFixed(1)
    : 0;
  const maxRisk = active.length ? Math.max(...active.map(z => z.failure_probability || 0)) : 0;
  const anomalyCount = active.filter(z => z.is_anomaly).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }} className="animate-fade">
      {/* header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Zap size={22} color="var(--cyan)" />
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--cyan)" }}>
              Crisis Grid — POWER Infrastructure
            </h1>
          </div>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
            BESCOM Bangalore · {SUBSTATIONS.length} substations monitored · {new Date().toLocaleString("en-IN")}
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onInjectFault} style={{
            background: "rgba(255,59,59,0.15)", border: "1px solid var(--red)",
            color: "var(--red)", borderRadius: 8, padding: "8px 16px",
            cursor: "pointer", fontSize: 12, fontWeight: 600,
          }}>
            ⚡ Simulate Fault
          </button>
        </div>
      </div>

      {/* emergency banner */}
      {emergencyMode && (
        <div className="animate-fade" style={{
          background: "rgba(255,59,59,0.12)", border: "1px solid var(--red)",
          borderRadius: 10, padding: "12px 18px", display: "flex", alignItems: "center", gap: 12,
          animation: "pulse-red 2s infinite",
        }}>
          <Shield size={18} color="var(--red)" />
          <div>
            <div style={{ color: "var(--red)", fontWeight: 700, fontSize: 14 }}>EMERGENCY MODE ACTIVE</div>
            <div style={{ color: "var(--text-muted)", fontSize: 12 }}>
              Power prioritised to: 🏥 Hospitals · 🛡 Military · 💧 Water Treatment · 🏘 Residential
            </div>
          </div>
        </div>
      )}

      {/* stat cards */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <StatCard label="Substations Online" value={SUBSTATIONS.length}  unit="active"  color="var(--blue)"  icon={Zap}          sub="BESCOM network" />
        <StatCard label="Anomalies Detected" value={anomalyCount}        unit="faults"  color="var(--red)"   icon={AlertTriangle} sub={anomalyCount > 0 ? "Immediate attention" : "All clear"} />
        <StatCard label="Avg Grid Load"      value={avgLoad}             unit="%"       color="var(--amber)" icon={Activity}      sub="Across all zones" />
        <StatCard label="Avg Transformer"    value={avgTemp}             unit="°C"      color="var(--cyan)"  icon={Thermometer}   sub="Temperature" />
      </div>

      {/* map + side panel */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 16 }}>
        <BangaloreMap substationData={substationData} emergencyMode={emergencyMode} rerouteAnimation={rerouteAnimation} />
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <RiskGauge probability={maxRisk} label="Highest Substation Risk" zone="Network Max" />
          <AlertPanel alerts={alerts.slice(0, 6)} />
        </div>
      </div>
    </div>
  );
}
