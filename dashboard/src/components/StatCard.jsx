export default function StatCard({ label, value, unit, color, icon: Icon, sub }) {
  return (
    <div style={{
      background: "var(--panel)",
      border: `1px solid ${color || "var(--border)"}22`,
      borderRadius: 12,
      padding: "18px 20px",
      display: "flex",
      flexDirection: "column",
      gap: 6,
      flex: 1,
      minWidth: 140,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--text-muted)", fontSize: 12 }}>
        {Icon && <Icon size={14} color={color || "var(--blue)"} />}
        {label}
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, color: color || "var(--cyan)" }}>
        {value}<span style={{ fontSize: 13, fontWeight: 400, marginLeft: 4, color: "var(--text-muted)" }}>{unit}</span>
      </div>
      {sub && <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{sub}</div>}
    </div>
  );
}
