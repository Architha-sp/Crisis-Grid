import { useMemo } from "react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area
} from "recharts";
import { generateHistoricalData, FUTURE_RISK_ZONES } from "../data/mockData";
import { TrendingUp, Clock, AlertTriangle } from "lucide-react";

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 8, padding: "10px 14px", fontSize: 12 }}>
      <div style={{ color: "var(--text-muted)", marginBottom: 6 }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color, marginBottom: 2 }}>
          {p.name}: <strong>{typeof p.value === "number" ? p.value.toFixed(1) : p.value}</strong>
        </div>
      ))}
    </div>
  );
};

export default function HistoricalAnalytics() {
  const raw = useMemo(() => generateHistoricalData(14), []);

  // aggregate by day
  const daily = useMemo(() => {
    const map = {};
    raw.forEach(r => {
      if (!map[r.time]) map[r.time] = { time: r.time, temp: [], load: [], voltage: [], failures: 0 };
      map[r.time].temp.push(r.transformer_temp);
      map[r.time].load.push(r.load);
      map[r.time].voltage.push(r.voltage);
      map[r.time].failures += r.failures;
    });
    return Object.values(map).map(d => ({
      time: d.time,
      avg_temp: d.temp.reduce((a, b) => a + b, 0) / d.temp.length,
      avg_load: d.load.reduce((a, b) => a + b, 0) / d.load.length,
      avg_voltage: d.voltage.reduce((a, b) => a + b, 0) / d.voltage.length,
      failures: d.failures,
    }));
  }, [raw]);

  return (
    <div className="animate-fade">
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700 }}>Historical Analytics</h2>
        <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>14-day trend analysis across all grid zones</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {/* transformer temperature trend */}
        <div style={{ background: "var(--panel)", borderRadius: 12, border: "1px solid var(--border)", padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <TrendingUp size={15} color="var(--red)" />
            <span style={{ fontWeight: 600, fontSize: 14 }}>Transformer Temperature Trend (°C)</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={daily}>
              <defs>
                <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF3B3B" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#FF3B3B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="time" tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 10 }} domain={[50, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="avg_temp" name="Avg Temp" stroke="var(--red)" fill="url(#tempGrad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* load fluctuations */}
        <div style={{ background: "var(--panel)", borderRadius: 12, border: "1px solid var(--border)", padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <TrendingUp size={15} color="var(--amber)" />
            <span style={{ fontWeight: 600, fontSize: 14 }}>Load Fluctuations (%)</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={daily}>
              <defs>
                <linearGradient id="loadGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FFB020" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#FFB020" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="time" tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 10 }} domain={[50, 100]} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="avg_load" name="Avg Load %" stroke="var(--amber)" fill="url(#loadGrad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* failure history */}
        <div style={{ background: "var(--panel)", borderRadius: 12, border: "1px solid var(--border)", padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <AlertTriangle size={15} color="var(--cyan)" />
            <span style={{ fontWeight: 600, fontSize: 14 }}>Failure Events per Day</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="time" tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="failures" name="Failures" fill="var(--blue)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* voltage stability */}
        <div style={{ background: "var(--panel)", borderRadius: 12, border: "1px solid var(--border)", padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <Clock size={15} color="var(--blue)" />
            <span style={{ fontWeight: 600, fontSize: 14 }}>Voltage Stability (V)</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="time" tick={{ fill: "var(--text-muted)", fontSize: 10 }} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 10 }} domain={[210, 245]} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="avg_voltage" name="Avg Voltage" stroke="var(--cyan)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* future risk zones */}
        <div style={{ background: "var(--panel)", borderRadius: 12, border: "1px solid var(--border)", padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <AlertTriangle size={15} color="var(--amber)" />
            <span style={{ fontWeight: 600, fontSize: 14 }}>Future Risk Zones</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {FUTURE_RISK_ZONES.map(r => {
              const color = r.risk > 0.7 ? "var(--red)" : r.risk > 0.5 ? "var(--amber)" : "var(--green)";
              const pct = r.risk * 100;
              return (
                <div key={r.zone} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                    <span style={{ fontWeight: 600 }}>{r.zone}</span>
                    <span style={{ color, fontWeight: 700 }}>{pct.toFixed(0)}% risk — {r.eta}</span>
                  </div>
                  <div style={{ background: "var(--bg)", borderRadius: 4, height: 8, overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 4, transition: "width 1s ease" }} />
                  </div>
                  <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{r.reason}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
