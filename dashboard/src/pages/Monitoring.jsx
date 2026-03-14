import { SUBSTATIONS } from "../data/bangaloreData";
import { Thermometer, Zap, Activity, Wifi, Heart } from "lucide-react";

const SEVERITY_COLOR = { low: "var(--green)", medium: "var(--amber)", high: "var(--red)", critical: "var(--red)" };
const SEVERITY_LABEL = { low: "NORMAL", medium: "WARNING", high: "HIGH RISK", critical: "CRITICAL" };

function Meter({ value, max, color }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div style={{ background: "var(--bg)", borderRadius: 4, height: 6, overflow: "hidden", flex: 1 }}>
      <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 4, transition: "width 0.6s ease" }} />
    </div>
  );
}

function SubstationCard({ sub, data }) {
  if (!data) return null;
  const color = SEVERITY_COLOR[data.severity] || "var(--green)";
  const r = data.sensor_readings || {};

  return (
    <div style={{
      background: "var(--panel)", border: `1px solid ${color}44`,
      borderRadius: 12, padding: 18,
      animation: data.severity === "critical" ? "pulse-red 2s infinite" : "none",
    }}>
      {/* header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14 }}>⚡ {sub.shortName}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{sub.area} · {sub.voltage_kv}kV · {sub.capacity_mva} MVA</div>
          <div style={{ fontSize: 11, color: data.fault_type !== "normal" ? color : "var(--text-muted)", marginTop: 2, fontWeight: data.fault_type !== "normal" ? 600 : 400 }}>
            {data.fault_type !== "normal" ? data.fault_type.replace(/_/g, " ").toUpperCase() : "Operating normally"}
          </div>
        </div>
        <div style={{ background: `${color}22`, border: `1px solid ${color}`, borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 700, color, whiteSpace: "nowrap" }}>
          {SEVERITY_LABEL[data.severity]}
        </div>
      </div>

      {/* sensor metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
        {[
          { label: "Voltage",     value: r.voltage_v?.toFixed(1),          unit: "V",   max: sub.voltage_kv >= 110 ? 250 : 75, icon: Zap,         col: "var(--blue)" },
          { label: "Current",     value: r.current_a?.toFixed(1),          unit: "A",   max: 150,  icon: Activity,    col: "var(--cyan)" },
          { label: "Temp",        value: r.transformer_temp_c?.toFixed(1), unit: "°C",  max: 120,  icon: Thermometer, col: color },
          { label: "Load",        value: r.load_percent?.toFixed(1),       unit: "%",   max: 100,  icon: Wifi,        col: r.load_percent > 85 ? "var(--red)" : "var(--amber)" },
        ].map(m => (
          <div key={m.label}>
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "var(--text-muted)", marginBottom: 3 }}>
              <m.icon size={10} color={m.col} />{m.label}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: m.col, minWidth: 52 }}>{m.value}<span style={{ fontSize: 9, color: "var(--text-muted)" }}> {m.unit}</span></span>
              <Meter value={parseFloat(m.value)} max={m.max} color={m.col} />
            </div>
          </div>
        ))}
      </div>

      {/* health + extra */}
      <div style={{ display: "flex", gap: 12, borderTop: "1px solid var(--border)", paddingTop: 10, flexWrap: "wrap" }}>
        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
          Freq: <span style={{ color: Math.abs((r.frequency_hz || 50) - 50) > 1 ? "var(--red)" : "var(--green)", fontWeight: 600 }}>
            {r.frequency_hz?.toFixed(2)} Hz
          </span>
        </div>
        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
          PF: <span style={{ color: "var(--cyan)", fontWeight: 600 }}>{r.power_factor?.toFixed(3)}</span>
        </div>
        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
          Health: <span style={{ color: r.health_score > 70 ? "var(--green)" : r.health_score > 40 ? "var(--amber)" : "var(--red)", fontWeight: 600 }}>
            {r.health_score?.toFixed(0)}/100
          </span>
        </div>
        <div style={{ fontSize: 11, color: "var(--text-muted)", marginLeft: "auto" }}>
          Risk: <span style={{ color, fontWeight: 600 }}>{(data.failure_probability * 100).toFixed(0)}%</span>
        </div>
      </div>
    </div>
  );
}

export default function Monitoring({ substationData }) {
  const counts = { low: 0, medium: 0, high: 0, critical: 0 };
  Object.values(substationData || {}).forEach(d => { if (counts[d.severity] !== undefined) counts[d.severity]++; });

  return (
    <div className="animate-fade">
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Zap size={18} color="var(--cyan)" />
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>Power Infrastructure Monitoring</h2>
        </div>
        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
          BESCOM Bangalore — Live sensor readings from {SUBSTATIONS.length} substations
        </p>
      </div>

      {/* summary bar */}
      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        {Object.entries(counts).map(([s, c]) => (
          <div key={s} style={{
            background: "var(--panel)", borderRadius: 8, padding: "7px 14px",
            border: `1px solid ${SEVERITY_COLOR[s]}44`,
            fontSize: 12, color: SEVERITY_COLOR[s], fontWeight: 600,
          }}>
            {SEVERITY_LABEL[s]}: {c}
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
        {SUBSTATIONS.map(sub => (
          <SubstationCard key={sub.id} sub={sub} data={substationData?.[sub.id]} />
        ))}
      </div>
    </div>
  );
}
