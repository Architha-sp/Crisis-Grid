import { useState, useEffect, useCallback, Suspense, lazy } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Monitoring from "./pages/Monitoring";
import FailurePrediction from "./pages/FailurePrediction";
import DecisionSupport from "./pages/DecisionSupport";
import HistoricalAnalytics from "./pages/HistoricalAnalytics";
import CascadeSimulation from "./pages/CascadeSimulation";
import { SUBSTATIONS } from "./data/bangaloreData";
import { generateLiveReading, analyzeReading } from "./data/mockData";

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [substationData, setSubstationData] = useState({});
  const [alerts, setAlerts] = useState([]);
  const [emergencyMode, setEmergencyMode] = useState(false);
  const [rerouteAnimation, setRerouteAnimation] = useState({ active: false });

  const processSubstation = useCallback((subId, forceAnomaly = false) => {
    const reading = generateLiveReading(subId, forceAnomaly);
    const result  = analyzeReading(reading);

    setSubstationData(prev => ({ ...prev, [subId]: result }));

    if (result.is_anomaly) {
      setAlerts(prev => [result, ...prev.filter(a => a.substation_id !== subId)].slice(0, 25));
    }

    if (result.decision_support?.emergency_mode) {
      setEmergencyMode(true);
    }

    return result;
  }, []);

  // initial load — all substations
  useEffect(() => {
    SUBSTATIONS.forEach(s => processSubstation(s.id));
  }, [processSubstation]);

  // live polling every 10 seconds — random substation
  useEffect(() => {
    const interval = setInterval(() => {
      const sub = SUBSTATIONS[Math.floor(Math.random() * SUBSTATIONS.length)];
      processSubstation(sub.id);
    }, 10000);
    return () => clearInterval(interval);
  }, [processSubstation]);

  // auto-clear emergency mode after 30s
  useEffect(() => {
    if (emergencyMode) {
      const t = setTimeout(() => setEmergencyMode(false), 30000);
      return () => clearTimeout(t);
    }
  }, [emergencyMode]);

  const handleInjectFault = () => {
    const sub = SUBSTATIONS[Math.floor(Math.random() * SUBSTATIONS.length)];
    const result = processSubstation(sub.id, true);
    const sim = result.decision_support?.recovery_simulation;
    if (sim) {
      setRerouteAnimation({ active: true, faultedId: sub.id, rerouteTo: sim.reroute_to });
      setTimeout(() => setRerouteAnimation({ active: false }), 6000);
    }
  };

  const sharedProps = { substationData, alerts, emergencyMode, rerouteAnimation };

  const pages = {
    dashboard:  <Dashboard  {...sharedProps} onInjectFault={handleInjectFault} />,
    monitoring: <Monitoring substationData={substationData} />,
    prediction: <FailurePrediction substationData={substationData} />,
    cascade:    <CascadeSimulation substationData={substationData} />,
    decision:   <DecisionSupport substationData={substationData} emergencyMode={emergencyMode} />,
    history:    <HistoricalAnalytics />,
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
      <Sidebar active={page} onChange={setPage} emergencyMode={emergencyMode} />
      <main style={{
        flex: 1, padding: 24, overflowY: "auto",
        background: emergencyMode
          ? "linear-gradient(180deg, rgba(255,59,59,0.04) 0%, var(--bg) 100%)"
          : "var(--bg)",
        transition: "background 0.5s ease",
      }}>
        {pages[page]}
      </main>
    </div>
  );
}
