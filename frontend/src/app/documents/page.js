"use client";
import { useState, useEffect, useCallback } from "react";
import ProtectedRoute from "../../components/ProtectedRoute";
import Navbar from "../../components/Navbar";
import DocumentUploader from "../../components/DocumentUploader";
import useAuthStore from "../../store/authStore";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function DocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const { getAuthHeader } = useAuthStore();

  const loadDocuments = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/documents`, {
        headers: getAuthHeader(),
      });
      const data = await res.json();
      if (data.success) {
        setDocuments(data.data.documents);
      }
    } catch (err) {
      console.error("Failed to load documents:", err);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeader]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  // Poll for status updates every 5 seconds if any document is processing
  useEffect(() => {
    const hasProcessing = documents.some((d) => d.status === "processing");
    if (!hasProcessing) return;

    const interval = setInterval(loadDocuments, 5000);
    return () => clearInterval(interval);
  }, [documents, loadDocuments]);

  const handleDelete = async (docId) => {
    if (!confirm("Are you sure you want to delete this document and all its chunks?")) return;

    setDeleteLoading(docId);
    try {
      const res = await fetch(`${API_URL}/documents/${docId}`, {
        method: "DELETE",
        headers: getAuthHeader(),
      });

      if (res.ok) {
        setDocuments((prev) => prev.filter((d) => d._id !== docId));
      }
    } catch (err) {
      console.error("Failed to delete:", err);
    } finally {
      setDeleteLoading(null);
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      indexed: { class: "badge-custom-success", icon: "✓", label: "Indexed" },
      processing: { class: "badge-custom-warning", icon: "⟳", label: "Processing" },
      failed: { class: "badge-custom-error", icon: "✕", label: "Failed" },
    };
    const s = map[status] || map.processing;
    return (
      <span className={`badge-custom ${s.class}`} style={{ borderRadius: "3px" }}>
        {s.icon} {s.label}
      </span>
    );
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <ProtectedRoute>
      <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", backgroundColor: "var(--bg-primary)" }}>
        <Navbar />

        <div style={{ flex: 1, padding: "2rem 1.5rem" }}>
          <div style={{ maxWidth: "900px", margin: "0 auto" }}>
            {/* Header */}
            <div style={{ marginBottom: "2rem" }}>
              <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.5rem", fontFamily: "var(--font-display)" }}>
                Document Management
              </h1>
              <p style={{ color: "var(--color-muted)", fontSize: "0.875rem" }}>
                Upload and manage your technical documentation. Indexed documents become the knowledge base for AI answers.
              </p>
            </div>

            {/* Uploader */}
            <div style={{ marginBottom: "2rem" }}>
              <DocumentUploader onUploadComplete={loadDocuments} />
            </div>

            {/* Documents List */}
            <div>
              <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "1rem", color: "var(--color-muted)", fontFamily: "var(--font-display)" }}>
                Uploaded Documents ({documents.length})
              </h2>

              {loading ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="skeleton" style={{ height: "72px", borderRadius: "var(--radius-custom)" }} />
                  ))}
                </div>
              ) : documents.length === 0 ? (
                <div
                  className="custom-card"
                  style={{
                    padding: "3rem",
                    textAlign: "center",
                    borderRadius: "var(--radius-custom)",
                  }}
                >
                  <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>📭</div>
                  <p style={{ color: "var(--color-muted)", fontSize: "0.875rem" }}>
                    No documents uploaded yet. Upload your first document above to get started.
                  </p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                  {documents.map((doc, index) => (
                    <div
                      key={doc._id}
                      className="custom-card"
                      style={{
                        padding: "1rem 1.25rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "1rem",
                        borderRadius: "var(--radius-custom)",
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
                          <span style={{ fontSize: "1rem" }}>
                            {doc.mimeType === "application/pdf" ? "📕" : "📝"}
                          </span>
                          <span style={{
                            fontWeight: 600,
                            fontSize: "0.875rem",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            color: "var(--color-ink)",
                          }}>
                            {doc.originalName}
                          </span>
                          {getStatusBadge(doc.status)}
                        </div>
                        <div className="font-mono-custom" style={{ display: "flex", gap: "1rem", fontSize: "0.725rem", color: "var(--color-muted)" }}>
                          <span>{formatFileSize(doc.fileSize)}</span>
                          <span>{doc.chunkCount} chunks</span>
                          <span>{formatDate(doc.createdAt)}</span>
                        </div>
                        {doc.errorMessage && (
                          <p style={{ fontSize: "0.75rem", color: "#ef4444", marginTop: "0.25rem", fontFamily: "var(--font-mono)" }}>
                            Error: {doc.errorMessage}
                          </p>
                        )}
                      </div>

                      <button
                        onClick={() => handleDelete(doc._id)}
                        className="btn-danger-custom"
                        disabled={deleteLoading === doc._id}
                        style={{ fontSize: "0.75rem", whiteSpace: "nowrap", borderRadius: "var(--radius-custom)" }}
                      >
                        {deleteLoading === doc._id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
