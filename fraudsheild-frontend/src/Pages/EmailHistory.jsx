
import { useCallback, useEffect, useMemo, useState } from "react";
import { getEmailHistory } from "../Api";

const PAGE_SIZE = 10;

function formatDate(value) {
  if (!value) return "N/A";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "N/A"
    : date.toLocaleString();
}

export default function EmailHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [verdictFilter, setVerdictFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getEmailHistory(500);
      setHistory(data.history || []);
      setCurrentPage(1);
    } catch (err) {
      setError(err.message || "Could not load email history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const categories = useMemo(() => {
    return [
      ...new Set(
        history
          .map((item) => item.scam_category_label || item.scam_category)
          .filter(Boolean)
      ),
    ].sort();
  }, [history]);

  const filteredHistory = useMemo(() => {
    const query = search.trim().toLowerCase();

    return history.filter((item) => {
      const verdict = (item.verdict || "").toUpperCase();

      const category =
        item.scam_category_label ||
        item.scam_category ||
        "Unknown";

      const matchesSearch =
        !query ||
        verdict.toLowerCase().includes(query) ||
        category.toLowerCase().includes(query) ||
        formatDate(item.created_at).toLowerCase().includes(query);

      const matchesVerdict =
        verdictFilter === "ALL" ||
        verdict === verdictFilter;

      const matchesCategory =
        categoryFilter === "ALL" ||
        category === categoryFilter;

      return matchesSearch && matchesVerdict && matchesCategory;
    });
  }, [history, search, verdictFilter, categoryFilter]);

  const totalScams = history.filter(
    (item) => item.verdict?.toUpperCase() === "SCAM"
  ).length;

  const totalLegitimate = history.filter(
    (item) => item.verdict?.toUpperCase() === "LEGITIMATE"
  ).length;

  const totalPages = Math.max(
    1,
    Math.ceil(filteredHistory.length / PAGE_SIZE)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedHistory = filteredHistory.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const resetFilters = () => {
    setSearch("");
    setVerdictFilter("ALL");
    setCategoryFilter("ALL");
    setCurrentPage(1);
  };

  return (
    <div className="email-history-page">
      <style>{`
        .email-history-page {
          padding: 28px;
          max-width: 1400px;
          margin: 0 auto;
          color: var(--text-primary, #172033);
        }

        .eh-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 26px;
        }

        .eh-title {
          font-size: 28px;
          font-weight: 750;
          margin: 0 0 7px;
        }

        .eh-subtitle {
          color: var(--text-secondary, #64748b);
          margin: 0;
          font-size: 14px;
        }

        .eh-refresh {
          border: 1px solid #dbe2ea;
          background: white;
          color: #263449;
          border-radius: 9px;
          padding: 10px 17px;
          cursor: pointer;
          font-weight: 600;
        }

        .eh-refresh:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .eh-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 24px;
        }

        .eh-stat {
          background: var(--card-bg, #ffffff);
          border: 1px solid var(--border-color, #e5eaf0);
          border-radius: 13px;
          padding: 20px;
        }

        .eh-stat-label {
          color: #64748b;
          font-size: 13px;
          margin-bottom: 9px;
        }

        .eh-stat-value {
          font-size: 27px;
          font-weight: 750;
        }

        .eh-table-card {
          background: var(--card-bg, #ffffff);
          border: 1px solid var(--border-color, #e5eaf0);
          border-radius: 13px;
          overflow: hidden;
        }

        .eh-table-heading {
          padding: 19px 20px;
          border-bottom: 1px solid #e8edf3;
          font-size: 16px;
          font-weight: 700;
        }

        .eh-filters {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 12px;
          padding: 18px 20px;
          border-bottom: 1px solid #edf0f4;
        }

        .eh-input,
        .eh-select {
          width: 100%;
          min-width: 0;
          padding: 11px 12px;
          border: 1px solid #dbe2ea;
          border-radius: 9px;
          background: white;
          color: #263449;
          font-size: 13px;
          outline: none;
        }

        .eh-input:focus,
        .eh-select:focus {
          border-color: #64748b;
        }

        .eh-table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        .eh-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 760px;
          font-size: 13px;
        }

        .eh-table th {
          text-align: left;
          padding: 14px 16px;
          color: #64748b;
          background: #f8fafc;
          font-weight: 650;
          white-space: nowrap;
        }

        .eh-table td {
          padding: 16px;
          border-top: 1px solid #edf0f4;
          vertical-align: middle;
        }

        .eh-table tr:hover td {
          background: #fafcff;
        }

        .eh-verdict {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 750;
        }

        .eh-scam {
          background: #fee2e2;
          color: #b91c1c;
        }

        .eh-legit {
          background: #dcfce7;
          color: #15803d;
        }

        .eh-category {
          font-weight: 600;
          color: #334155;
        }

        .eh-muted {
          color: #64748b;
        }

        .eh-empty {
          text-align: center;
          padding: 55px 20px;
          color: #64748b;
        }

        .eh-empty-title {
          font-size: 17px;
          font-weight: 700;
          color: #334155;
          margin-bottom: 7px;
        }

        .eh-error {
          background: #fef2f2;
          color: #b91c1c;
          border: 1px solid #fecaca;
          border-radius: 10px;
          padding: 14px 16px;
          margin-bottom: 18px;
        }

        .eh-pagination {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          padding: 16px 20px;
          border-top: 1px solid #edf0f4;
        }

        .eh-page-info {
          color: #64748b;
          font-size: 13px;
        }

        .eh-page-buttons {
          display: flex;
          gap: 8px;
        }

        .eh-page-button {
          border: 1px solid #dbe2ea;
          background: white;
          color: #263449;
          border-radius: 8px;
          padding: 8px 13px;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
        }

        .eh-page-button:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .eh-footer {
          color: #94a3b8;
          font-size: 12px;
          padding: 15px 20px;
          border-top: 1px solid #edf0f4;
        }

        @media (max-width: 700px) {
          .email-history-page {
            padding: 17px;
          }

          .eh-title {
            font-size: 23px;
          }

          .eh-stats {
            grid-template-columns: 1fr;
            gap: 10px;
          }

          .eh-stat {
            padding: 16px;
          }

          .eh-filters {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="eh-header">
        <div>
          <h1 className="eh-title">Email Analysis History</h1>
          <p className="eh-subtitle">
            Search, filter and review your previous email scans.
          </p>
        </div>

        <button
          className="eh-refresh"
          onClick={loadHistory}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh"}
        </button>
      </div>

      {error && <div className="eh-error">{error}</div>}

      <div className="eh-stats">
        <div className="eh-stat">
          <div className="eh-stat-label">Total Email Scans</div>
          <div className="eh-stat-value">{history.length}</div>
        </div>

        <div className="eh-stat">
          <div className="eh-stat-label">Scam Emails</div>
          <div className="eh-stat-value" style={{ color: "#dc2626" }}>
            {totalScams}
          </div>
        </div>

        <div className="eh-stat">
          <div className="eh-stat-label">Legitimate Emails</div>
          <div className="eh-stat-value" style={{ color: "#16a34a" }}>
            {totalLegitimate}
          </div>
        </div>
      </div>

      <div className="eh-table-card">
        <div className="eh-table-heading">
          Recent Email Scans
        </div>

        <div className="eh-filters">
          <input
            className="eh-input"
            type="text"
            placeholder="Search verdict, category or date..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />

          <select
            className="eh-select"
            value={verdictFilter}
            onChange={(e) => {
              setVerdictFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="ALL">All Results</option>
            <option value="SCAM">Scam Only</option>
            <option value="LEGITIMATE">Legitimate Only</option>
          </select>

          <select
            className="eh-select"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="ALL">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="eh-empty">Loading email history...</div>
        ) : filteredHistory.length === 0 ? (
          <div className="eh-empty">
            <div className="eh-empty-title">
              No Matching Email History
            </div>
            <div>
              Try changing your search or filter settings.
            </div>
            <button
              className="eh-page-button"
              style={{ marginTop: 14 }}
              onClick={resetFilters}
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div className="eh-table-wrap">
              <table className="eh-table">
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>Verdict</th>
                    <th>Scam Probability</th>
                    <th>Scam Category</th>
                    <th>Category Probability</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedHistory.map((item) => {
                    const isScam =
                      item.verdict?.toUpperCase() === "SCAM";

                    return (
                      <tr key={item.id}>
                        <td className="eh-muted">
                          {formatDate(item.created_at)}
                        </td>

                        <td>
                          <span
                            className={`eh-verdict ${
                              isScam ? "eh-scam" : "eh-legit"
                            }`}
                          >
                            {item.verdict}
                          </span>
                        </td>

                        <td>
                          <strong>
                            {Number(
                              item.scam_probability ?? 0
                            ).toFixed(2)}%
                          </strong>
                        </td>

                        <td className="eh-category">
                          {item.scam_category_label ||
                            item.scam_category ||
                            "Unknown"}
                        </td>

                        <td>
                          {Number(
                            item.category_probability ?? 0
                          ).toFixed(2)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="eh-pagination">
              <div className="eh-page-info">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredHistory.length)}
                {" "}of {filteredHistory.length} results
              </div>

              <div className="eh-page-buttons">
                <button
                  className="eh-page-button"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage(safePage - 1)}
                >
                  Previous
                </button>

                <button
                  className="eh-page-button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage(safePage + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}

        <div className="eh-footer">
          Only prediction metadata is stored. Email subject, sender and body
          are not saved in history. This page currently loads up to 500 records.
        </div>
      </div>
    </div>
  );
}
