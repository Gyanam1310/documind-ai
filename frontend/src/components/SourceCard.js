"use client";

export default function SourceCard({ source, index }) {
  const getBadgeClass = (score) => {
    if (score >= 0.7) return "badge-custom-success";
    if (score >= 0.4) return "badge-custom-warning";
    return "badge-custom-error";
  };

  return (
    <div
      className="font-mono-custom"
      style={{
        padding: "0.625rem 0.875rem",
        borderRadius: "var(--radius-custom)",
        backgroundColor: "var(--bg-secondary)",
        border: "1px solid var(--color-border)",
        fontSize: "0.75rem",
        transition: "var(--transition-theme)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.375rem" }}>
        <span style={{ fontWeight: 600, color: "var(--color-accent)" }}>
          📄 {source.documentName || "Unknown Document"}
        </span>
        {source.score != null && (
          <span
            className={`badge-custom ${getBadgeClass(source.score)}`}
            style={{ fontSize: "0.65rem", borderRadius: "3px" }}
          >
            {(source.score * 100).toFixed(0)}% match
          </span>
        )}
      </div>
      <p
        style={{
          color: "var(--color-ink)",
          opacity: 0.85,
          margin: 0,
          lineHeight: 1.5,
          overflow: "hidden",
          textOverflow: "ellipsis",
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
        }}
      >
        {source.chunkText}
      </p>
    </div>
  );
}
