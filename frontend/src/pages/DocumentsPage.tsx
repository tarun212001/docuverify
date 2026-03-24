import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { documentsApi } from "../api/documents";
import type { Document } from "../types";

const STATUS_COLORS: Record<string, string> = {
  PENDING_REVIEW: "#f59e0b",
  CONFIRMED: "#10b981",
  REJECTED: "#ef4444",
  PENDING: "#94a3b8",
  PROCESSING: "#3b82f6",
  FAILED: "#6b7280",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING_REVIEW: "Pending Review",
  CONFIRMED: "Confirmed",
  REJECTED: "Rejected",
  PENDING: "Pending",
  PROCESSING: "Processing",
  FAILED: "Failed",
};

const DOC_TYPE_LABELS: Record<string, string> = {
  DRIVERS_LICENSE: "Driver's License",
  PASSPORT: "Passport",
  STUDENT_ID: "Student ID",
  POWER_OF_ATTORNEY: "Power of Attorney",
  UNKNOWN: "Unknown",
};

const FILTERS = ["ALL", "PENDING_REVIEW", "CONFIRMED", "REJECTED", "FAILED"] as const;
type Filter = typeof FILTERS[number];

export default function DocumentsPage() {
  const navigate = useNavigate();
  const [docs, setDocs] = useState<Document[]>([]);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const loadDocs = (f: Filter) => {
    setLoading(true);
    documentsApi.list(f === "ALL" ? undefined : f)
      .then((res) => { setDocs(res.data.content); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { loadDocs(filter); }, [filter]);

  const handleReject = async (id: string) => {
    try {
      await documentsApi.reject(id);
      loadDocs(filter);
    } catch {
      alert("Failed to reject document.");
    }
  };

  const filtered = docs.filter((d) =>
    d.originalFilename.toLowerCase().includes(search.toLowerCase()) ||
    (DOC_TYPE_LABELS[d.documentType] ?? d.documentType).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: "2rem", maxWidth: 1000, margin: "0 auto" }}>
      <div style={{ marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 700, color: "#f1f5f9", margin: 0 }}>Documents</h1>
          <p style={{ color: "#94a3b8", marginTop: "0.25rem" }}>All uploaded documents</p>
        </div>
        <button
          onClick={() => navigate("/upload")}
          style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 8, padding: "0.625rem 1.25rem", fontWeight: 600, cursor: "pointer", fontSize: "0.9rem" }}
        >
          + Upload Document
        </button>
      </div>

      <div style={{ display: "flex", gap: "1rem", marginBottom: "1.5rem", alignItems: "center", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Search by filename or type…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 200, background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "0.6rem 1rem", color: "#e2e8f0", fontSize: "0.9rem", outline: "none" }}
        />
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} style={{
              background: filter === f ? "#3b82f6" : "#1e293b",
              color: filter === f ? "#fff" : "#94a3b8",
              border: `1px solid ${filter === f ? "#3b82f6" : "#334155"}`,
              borderRadius: 6, padding: "0.4rem 0.85rem", cursor: "pointer", fontSize: "0.8rem", fontWeight: 500, whiteSpace: "nowrap",
            }}>
              {f === "ALL" ? "All" : STATUS_LABELS[f]}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background: "#1e293b", borderRadius: 12, border: "1px solid #334155", overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
            {search ? "No documents match your search." : "No documents found."}
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#0f172a" }}>
                {["File Name", "Type", "Status", "Uploaded", "Actions"].map(h => (
                  <th key={h} style={{ padding: "0.75rem 1.5rem", textAlign: "left", fontSize: "0.75rem", color: "#64748b", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((doc, i) => (
                <tr key={doc.id} style={{ borderTop: "1px solid #334155", background: i % 2 !== 0 ? "#ffffff05" : "transparent" }}>
                  <td style={{ padding: "1rem 1.5rem" }}>
                    <div style={{ color: "#e2e8f0", fontSize: "0.9rem", fontWeight: 500 }}>{doc.originalFilename}</div>
                    <div style={{ color: "#475569", fontSize: "0.75rem", marginTop: 2 }}>ID: {doc.id.slice(0, 8)}…</div>
                  </td>
                  <td style={{ padding: "1rem 1.5rem", color: "#94a3b8", fontSize: "0.85rem" }}>
                    {DOC_TYPE_LABELS[doc.documentType] ?? doc.documentType}
                  </td>
                  <td style={{ padding: "1rem 1.5rem" }}>
                    <span style={{ background: (STATUS_COLORS[doc.status] ?? "#6b7280") + "22", color: STATUS_COLORS[doc.status] ?? "#6b7280", borderRadius: 99, padding: "0.2rem 0.75rem", fontSize: "0.75rem", fontWeight: 600 }}>
                      {STATUS_LABELS[doc.status] ?? doc.status}
                    </span>
                  </td>
                  <td style={{ padding: "1rem 1.5rem", color: "#64748b", fontSize: "0.85rem" }}>
                    {new Date(doc.uploadedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td style={{ padding: "1rem 1.5rem" }}>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      {doc.status !== "REJECTED" && (
                        <button
                          onClick={() => navigate(`/review/${doc.id}`)}
                          style={{ background: doc.status === "CONFIRMED" ? "#10b98122" : "#3b82f622", color: doc.status === "CONFIRMED" ? "#10b981" : "#3b82f6", border: `1px solid ${doc.status === "CONFIRMED" ? "#10b98144" : "#3b82f644"}`, borderRadius: 6, padding: "0.3rem 0.75rem", cursor: "pointer", fontSize: "0.8rem", fontWeight: 500 }}
                        >
                          {doc.status === "CONFIRMED" ? "View" : "Review"}
                        </button>
                      )}
                      {doc.status === "PENDING_REVIEW" && (
                        <button
                          onClick={() => handleReject(doc.id)}
                          style={{ background: "#ef444422", color: "#ef4444", border: "1px solid #ef444444", borderRadius: 6, padding: "0.3rem 0.75rem", cursor: "pointer", fontSize: "0.8rem", fontWeight: 500 }}
                        >
                          Reject
                        </button>
                      )}
                      {doc.status === "REJECTED" && (
                        <span style={{ color: "#475569", fontSize: "0.8rem" }}>—</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {!loading && (
        <div style={{ marginTop: "1rem", color: "#475569", fontSize: "0.8rem", textAlign: "right" }}>
          {filtered.length} document{filtered.length !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}