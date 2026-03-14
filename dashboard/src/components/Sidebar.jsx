import { Zap, Activity, AlertTriangle, Brain, Clock, Menu, X, GitBranch } from "lucide-react";
import { useState } from "react";

const NAV = [
  { id: "dashboard",   label: "Dashboard",           icon: Zap },
  { id: "monitoring",  label: "Infrastructure",       icon: Activity },
  { id: "prediction",  label: "Failure Prediction",   icon: AlertTriangle },
  { id: "cascade",     label: "Cascade Simulation",   icon: GitBranch },
  { id: "decision",    label: "AI Decision Support",  icon: Brain },
  { id: "history",     label: "Historical Analytics", icon: Clock },
];

export default function Sidebar({ active, onChange, emergencyMode }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside style={{
      width: collapsed ? 64 : 220,
      minHeight: "100vh",
      background: "var(--panel)",
      borderRight: "1px solid var(--border)",
      display: "flex",
      flexDirection: "column",
      transition: "width 0.2s ease",
      flexShrink: 0,
    }}>
      {/* logo */}
      <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: emergencyMode ? "var(--red)" : "var(--blue)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
          animation: emergencyMode ? "pulse-red 1.5s infinite" : "none",
        }}>
          <Zap size={18} color="#fff" />
        </div>
        {!collapsed && (
          <span style={{ fontWeight: 700, fontSize: 15, color: emergencyMode ? "var(--red)" : "var(--cyan)", letterSpacing: 1 }}>
            CRISIS GRID
          </span>
        )}
        <button onClick={() => setCollapsed(!collapsed)} style={{ marginLeft: "auto", background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
          {collapsed ? <Menu size={16} /> : <X size={16} />}
        </button>
      </div>

      {/* nav */}
      <nav style={{ flex: 1, padding: "12px 8px" }}>
        {NAV.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button key={id} onClick={() => onChange(id)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10,
              padding: "10px 12px", borderRadius: 8, border: "none", cursor: "pointer",
              background: isActive ? "rgba(58,134,255,0.15)" : "transparent",
              color: isActive ? "var(--blue)" : "var(--text-muted)",
              borderLeft: isActive ? "2px solid var(--blue)" : "2px solid transparent",
              marginBottom: 4, transition: "all 0.15s",
              justifyContent: collapsed ? "center" : "flex-start",
            }}>
              <Icon size={18} />
              {!collapsed && <span style={{ fontSize: 13, fontWeight: isActive ? 600 : 400 }}>{label}</span>}
            </button>
          );
        })}
      </nav>

      {/* emergency badge */}
      {emergencyMode && (
        <div style={{ padding: 12, margin: 8, borderRadius: 8, background: "rgba(255,59,59,0.15)", border: "1px solid var(--red)", textAlign: "center" }}>
          {!collapsed && <span style={{ color: "var(--red)", fontSize: 11, fontWeight: 700, letterSpacing: 1 }}>⚠ EMERGENCY MODE</span>}
          {collapsed && <span style={{ color: "var(--red)", fontSize: 16 }}>⚠</span>}
        </div>
      )}
    </aside>
  );
}
