import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { documentsApi } from "../api/documents";
import type { DashboardStats, Document } from "../types";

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

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pending, setPending] = useState<Document[]>([]);
  const [confirmed, setConfirmed] = useState<Document[]>([]);
  const [rejected, setRejected] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      documentsApi.getStats(),
      documentsApi.list("PENDING_REVIEW"),
      documentsApi.list("CONFIRMED"),
      documentsApi.list("REJECTED"),
    ]).then(([s, pendingRes, confirmedRes, rejectedRes]) => {
      setStats(s.data);
      setPending(pendingRes.data.content.slice(0, 5));
      setConfirmed(confirmedRes.data.content.slice(0, 5));
      setRejected(rejectedRes.data.content.slice(0, 5));
    }).finally(() => setLoading(false));
  };

  useEffect(() => { loadData(); }, []);

  const handleReject = async (id: string) => {
    if (!confirm("Reject this document?")) return;
    try { await documentsApi.reject(id); loadData(); }
    catch { alert("Failed to reject."); }
  };

  const handleReactivate = async (id: string) => {
    try { await documentsApi.reactivate(id); loadData(); }
    catch { alert("Failed to reactivate."); }
  };

  const handleDelete = async (id: string, filename: string) => {
    if (!confirm(`Permanently delete "${filename}"? This cannot be undone.`)) return;
    try { await documentsApi.delete(id); loadData(); }
    catch { alert("Failed to delete."); }
  };

  const Section = ({
    title, docs, empty, showReview, showReject, showReactivate, showView, showDelete
  }: {
    title: string; docs: Document[]; empty: string;
    showReview?: boolean; showReject?: boolean;
    showReactivate?: boolean; showView?: boolean; showDelete?: boolean;
  }) => (
    <div style={{ background: "#1e293b", borderRadius: 12, border: "1px solid #334155", overflow: "hidden", marginBottom: "1.5rem" }}>
      <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid #334155", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0, fontSize: "1rem", fontWeight: 600, color: "#f1f5f9" }}>{title}</h2>
        <button onClick={() => navigate("/documents")} style={{ background: "none", border: "none", color: "#3b82f6", cursor: "pointer", fontSize: "0.85rem", fontWeight: 500 }}>View all →</button>
      </div>
      {loading ? (
        <div style={{ padding: "2rem", textAlign: "center", color: "#64748b" }}>Loading…</div>
      ) : docs.length === 0 ? (
        <div style={{ padding: "2rem", textAlign: "center", color: "#64748b" }}>{empty}</div>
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
            {docs.map((doc, i) => (
              <tr key={doc.id} style={{ borderTop: "1px solid #334155", background: i % 2 !== 0 ? "#ffffff05" : "transparent" }}>
                <td style={{ padding: "1rem 1.5rem" }}>
                  <div style={{ color: "#e2e8f0", fontSize: "0.9rem" }}>{doc.originalFilename}</div>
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
                  {new Date(doc.uploadedAt).toLocaleDateString()}
                </td>
                <td style={{ padding: "1rem 1.5rem" }}>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {showReview && (
                      <button onClick={() => navigate(`/review/${doc.id}`)}
                        style={{ background: "#3b82f622", color: "#3b82f6", border: "1px solid #3b82f644", borderRadius: 6, padding: "0.3rem 0.75rem", cursor: "pointer", fontSize: "0.8rem", fontWeight: 500 }}>
                        Review
                      </button>
                    )}
                    {showView && (
                      <button onClick={() => navigate(`/review/${doc.id}`)}
                        style={{ background: "#10b98122", color: "#10b981", border: "1px solid #10b98144", borderRadius: 6, padding: "0.3rem 0.75rem", cursor: "pointer", fontSize: "0.8rem", fontWeight: 500 }}>
                        View
                      </button>
                    )}
                    {showReject && (
                      <button onClick={() => handleReject(doc.id)}
                        style={{ background: "#ef444422", color: "#ef4444", border: "1px solid #ef444444", borderRadius: 6, padding: "0.3rem 0.75rem", cursor: "pointer", fontSize: "0.8rem", fontWeight: 500 }}>
                        Reject
                      </button>
                    )}
                    {showReactivate && (
                      <button onClick={() => handleReactivate(doc.id)}
                        style={{ background: "#f59e0b22", color: "#f59e0b", border: "1px solid #f59e0b44", borderRadius: 6, padding: "0.3rem 0.75rem", cursor: "pointer", fontSize: "0.8rem", fontWeight: 500 }}>
                        Review Again
                      </button>
                    )}
                    {showDelete && (
                      <button onClick={() => handleDelete(doc.id, doc.originalFilename)}
                        style={{ background: "#71717a22", color: "#a1a1aa", border: "1px solid #71717a44", borderRadius: 6, padding: "0.3rem 0.75rem", cursor: "pointer", fontSize: "0.8rem", fontWeight: 500 }}>
                        🗑 Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  return (
    <div style={{ padding: "2rem", maxWidth: 1000, margin: "0 auto" }}>
      <div style={{ marginBottom: "2rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 700, color: "#f1f5f9", margin: 0 }}>Dashboard</h1>
          <p style={{ color: "#94a3b8", marginTop: "0.25rem" }}>Document processing overview</p>
        </div>
        <button onClick={() => navigate("/upload")}
          style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: 8, padding: "0.625rem 1.25rem", fontWeight: 600, cursor: "pointer", fontSize: "0.9rem" }}>
          + Upload Document
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
        {[
          { label: "Total", value: stats?.totalDocuments ?? "—", color: "#3b82f6" },
          { label: "Pending Review", value: stats?.pendingReview ?? "—", color: "#f59e0b" },
          { label: "Confirmed", value: stats?.confirmed ?? "—", color: "#10b981" },
          { label: "Rejected", value: stats?.rejected ?? "—", color: "#ef4444" },
        ].map(card => (
          <div key={card.label} style={{ background: "#1e293b", borderRadius: 12, padding: "1.25rem 1.5rem", border: "1px solid #334155" }}>
            <div style={{ fontSize: "0.75rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>{card.label}</div>
            <div style={{ fontSize: "2rem", fontWeight: 700, color: card.color }}>{loading ? "…" : card.value}</div>
          </div>
        ))}
      </div>

      <Section title="⏳ Pending Review" docs={pending} empty="No documents pending review." showReview showReject showDelete />
      <Section title="✅ Confirmed" docs={confirmed} empty="No confirmed documents." showView showDelete />
      <Section title="🚫 Rejected" docs={rejected} empty="No rejected documents." showReactivate showDelete />
    </div>
  );
}
