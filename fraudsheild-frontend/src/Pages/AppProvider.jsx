import { createContext, useContext, useEffect, useState } from "react";
import { getStats, getReports, createReport } from "../Api";

const Ctx = createContext(null);

export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [checks, setChecks] = useState([]);
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [statsData, reportsData] = await Promise.all([
        getStats(),
        getReports(),
      ]);

      setStats(statsData);
      setChecks(statsData?.recent || []);
      setReports(
        Array.isArray(reportsData)
          ? reportsData
          : reportsData?.reports || []
      );

    } catch (err) {
      console.error("Failed to load data:", err);
      setError("Failed to load data from server.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    refreshData();
  }, []);

  const addCheck = async (c) => {
    setChecks((prev) => [c, ...prev]);

    try {
      const data = await getStats();
      setStats(data);
      setChecks(data?.recent || []);
    } catch (err) {
      console.error("Failed to refresh stats:", err);
    }
  };

  const addReport = async (r) => {
    try {
      const savedReport = await createReport(r);

      const newReport =
        savedReport?.report || savedReport;

      setReports((prev) => [newReport, ...prev]);

      return newReport;

    } catch (err) {
      console.error("Failed to save report:", err);
      throw err;
    }
  };

  return (
    <Ctx.Provider
      value={{
        checks,
        reports,
        stats,
        loading,
        error,
        addCheck,
        addReport,
        refreshData,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
