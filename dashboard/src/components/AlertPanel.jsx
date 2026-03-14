import { AlertTriangle, CheckCircle, XCircle, Bell } from "lucide-react";

const SEVERITY_CONFIG = {
  critical: { color: "var(--red)",   icon: XCircle,       bg: "rgba(255,59,59,0.1)" },
  high:     { color: "var(--red)",   icon: AlertTriangle, bg: "rgba(255,59,59,0.08)" },
  medium:   { color: "var(--amber)", icon: AlertTriangle, bg: "rgba(255,176,32,0.1)" },
  low:      { color: "var(--green)", icon: CheckCircle,   bg: "rgba(57,255,20,0.08)" },
};

export default function AlertPanel({ alerts }) {
  if (!alerts || alerts.length === 0) {
    return (
      <div style={{ background: "var(--panel)", borderRadius: 12, padding: 20, border: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <Bell size={16} color="var(--blue)" />
          <span style={{ fontWeight: 600, fontSize: 14 }}>Live Alerts</span>
        </div>
        <div style={{ color: "var(--text-muted)", fontSize: 13, textAlign: "center", padding: "20px 0" }}>
          All systems normal
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: "var(--panel)", borderRadius: 12, padding: 20, border: "1px solid var(--border)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <Bell size={16} color="var(--blue)" />
        <span style={{ fontWeight: 600, fontSize: 14 }}>Live Alerts</span>
        <span style={{ marginLeft: "auto", background: "var(--red)", color: "#fff", borderRadius: 10, padding: "2px 8px", fontSize: 11, fontWeight: 700 }}>
          {alerts.length}
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 320, overflowY: "auto" }}>
        {alerts.map((alert, i) => {
          const cfg = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.low;
          const Icon = cfg.icon;
          return (
            <div key={i} className="animate-fade" style={{
              background: cfg.bg,
              border: `1px solid ${cfg.color}33`,
              borderRadius: 8,
              padding: "10px 12px",
              display: "flex",
              gap: 10,
              alignItems: "flex-start",
            }}>
              <Icon size={15} color={cfg.color} style={{ marginTop: 1, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: cfg.color }}>{alert.zone} — {alert.fault_type?.replace(/_/g, " ").toUpperCase()}</div>
                <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{alert.decision_support?.notification}</div>
                <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 2 }}>{new Date(alert.sensor_readings?.timestamp).toLocaleTimeString()}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
