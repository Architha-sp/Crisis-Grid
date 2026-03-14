import RiskGauge from "../components/RiskGauge";
import { SUBSTATIONS, FUTURE_RISK_ZONES } from "../data/bangaloreData";
import { AlertTriangle, Clock, TrendingUp, Zap } from "lucide-react";

export default function FailurePrediction({ substationData }) {
  const sorted = SUBSTATIONS.map(s => ({
    ...s,
    data: substationData?.[s.id],
    prob: substationData?.[s.id]?.failure_probability || 0,
  })).sort((a, b) => b.prob - a.prob);

  return (
    <div className="animate-fade">
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Zap size={18} color="var(--cyan)" />
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>Power Failure Prediction</h2>
        </div>
        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
          ML risk assessment — BESCOM Bangalore substations
        </p>
      </div>

      {/* gauges */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 14, marginBottom: 24 }}>
        {sorted.map(s => (
          <RiskGauge key={s.id} probability={s.prob} label="Failure Risk" zone={s.shortName} />
        ))}
      </div>

      {/* ranking table */}
      <div style={{ background: "var(--panel)", borderRadius: 12, border: "1px solid var(--border)", padding: 20, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <TrendingUp size={15} color="var(--blue)" />
          <span style={{ fontWeight: 600, fontSize: 14 }}>Substation Risk Ranking</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ color: "var(--text-muted)", fontSize: 11 }}>
                {["Rank","Substation","Area","kV","Fault Type","Risk %","Severity","Status"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "6px 10px", borderBottom: "1px solid var(--border)", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((s, i) => {
                const color = s.prob > 0.75 ? "var(--red)" : s.prob > 0.45 ? "var(--amber)" : "var(--green)";
                return (
                  <tr key={s.id} style={{ borderBottom: "1px solid var(--border)22" }}>
                    <td style={{ padding: "8px 10px", color: "var(--text-muted)" }}>#{i + 1}</td>
                    <td style={{ padding: "8px 10px", fontWeight: 600 }}>⚡ {s.shortName}</td>
                    <td style={{ padding: "8px 10px", color: "var(--text-muted)", fontSize: 11 }}>{s.area}</td>
                    <td style={{ padding: "8px 10px", color: "var(--text-muted)" }}>{s.voltage_kv}kV</td>
                    <td style={{ padding: "8px 10px", color: "var(--text-muted)" }}>{s.data?.fault_type?.replace(/_/g, " ") || "—"}</td>
                    <td style={{ padding: "8px 10px", color, fontWeight: 700 }}>{(s.prob * 100).toFixed(1)}%</td>
                    <td style={{ padding: "8px 10px", color }}>{s.data?.severity?.toUpperCase() || "—"}</td>
                    <td style={{ padding: "8px 10px" }}>
                      <span style={{ background: `${color}22`, color, borderRadius: 4, padding: "2px 8px", fontSize: 10 }}>
                        {s.data?.is_anomaly ? "ANOMALY" : "NORMAL"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* future risk */}
      <div style={{ background: "var(--panel)", borderRadius: 12, border: "1px solid var(--border)", padding: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <Clock size={15} color="var(--amber)" />
          <span style={{ fontWeight: 600, fontSize: 14 }}>Predicted Future Risk — BESCOM Network</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {FUTURE_RISK_ZONES.map(r => {
            const sub = SUBSTATIONS.find(s => s.id === r.zone);
            const color = r.risk > 0.7 ? "var(--red)" : r.risk > 0.5 ? "var(--amber)" : "var(--green)";
            return (
              <div key={r.zone} style={{ background: `${color}0D`, border: `1px solid ${color}33`, borderRadius: 8, padding: "12px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <div>
                    <span style={{ fontWeight: 700, fontSize: 13 }}>⚡ {sub?.shortName}</span>
                    <span style={{ fontSize: 11, color: "var(--text-muted)", marginLeft: 8 }}>{sub?.area} · {sub?.voltage_kv}kV</span>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ color, fontWeight: 700, fontSize: 16 }}>{(r.risk * 100).toFixed(0)}%</div>
                    <div style={{ fontSize: 10, color: "var(--text-muted)" }}>ETA: {r.eta}</div>
                  </div>
                </div>
                <div style={{ background: "var(--bg)", borderRadius: 4, height: 6, overflow: "hidden", marginBottom: 6 }}>
                  <div style={{ width: `${r.risk * 100}%`, height: "100%", background: color, borderRadius: 4 }} />
                </div>
                <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{r.reason}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
