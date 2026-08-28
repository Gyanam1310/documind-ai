"use client";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import useAuthStore from "../store/authStore";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function DocumentUploader({ onUploadComplete }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const { getAuthHeader } = useAuthStore();

  const onDrop = useCallback(
    async (acceptedFiles) => {
      if (acceptedFiles.length === 0) return;

      setUploading(true);
      setError(null);
      setSuccess(null);

      const file = acceptedFiles[0];
      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await fetch(`${API_URL}/documents`, {
          method: "POST",
          headers: getAuthHeader(),
          body: formData,
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Upload failed");
        }

        setSuccess(`"${file.name}" uploaded successfully! Indexing in progress...`);
        onUploadComplete?.();
      } catch (err) {
        setError(err.message);
      } finally {
        setUploading(false);
      }
    },
    [getAuthHeader, onUploadComplete]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "text/plain": [".txt"],
      "text/markdown": [".md"],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    multiple: false,
    disabled: uploading,
  });

  return (
    <div>
      <div
        {...getRootProps()}
        style={{
          padding: "2rem",
          borderRadius: "var(--radius-custom)",
          border: `2px dashed ${
            isDragActive
              ? "var(--color-accent)"
              : "var(--color-border)"
          }`,
          background: isDragActive
            ? "var(--color-accent-subtle)"
            : "var(--bg-surface)",
          textAlign: "center",
          cursor: uploading ? "not-allowed" : "pointer",
          transition: "all 150ms ease",
          opacity: uploading ? 0.6 : 1,
        }}
        onMouseEnter={(e) => {
          if (!uploading && !isDragActive) {
            e.currentTarget.style.borderColor = "var(--color-accent)";
          }
        }}
        onMouseLeave={(e) => {
          if (!uploading && !isDragActive) {
            e.currentTarget.style.borderColor = "var(--color-border)";
          }
        }}
      >
        <input {...getInputProps()} />

        {uploading ? (
          <div>
            <div
              className="animate-spin"
              style={{
                width: "40px",
                height: "40px",
                border: "3px solid var(--color-border)",
                borderTop: "3px solid var(--color-accent)",
                borderRadius: "50%",
                margin: "0 auto 0.75rem",
              }}
            />
            <p style={{ color: "var(--color-muted)", fontSize: "0.875rem" }}>
              Uploading and processing...
            </p>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
              {isDragActive ? "📥" : "📄"}
            </div>
            <p style={{ color: "var(--color-ink)", fontWeight: 600, marginBottom: "0.25rem" }}>
              {isDragActive
                ? "Drop your file here..."
                : "Drag & drop a document, or click to browse"}
            </p>
            <p style={{ color: "var(--color-muted)", fontSize: "0.8rem" }}>
              Supports PDF, Markdown (.md), and plain text (.txt) • Max 10MB
            </p>
          </div>
        )}
      </div>

      {/* Status messages */}
      {error && (
        <div
          className="animate-fade-in"
          style={{
            marginTop: "0.75rem",
            padding: "0.75rem 1rem",
            borderRadius: "var(--radius-custom)",
            background: "rgba(239, 68, 68, 0.1)",
            border: "1px solid rgba(239, 68, 68, 0.2)",
            color: "#ef4444",
            fontSize: "0.8125rem",
          }}
        >
          ❌ {error}
        </div>
      )}

      {success && (
        <div
          className="animate-fade-in"
          style={{
            marginTop: "0.75rem",
            padding: "0.75rem 1rem",
            borderRadius: "var(--radius-custom)",
            background: "var(--color-accent-subtle)",
            border: "1px solid var(--color-accent-border)",
            color: "var(--color-accent)",
            fontSize: "0.8125rem",
          }}
        >
          ✅ {success}
        </div>
      )}
    </div>
  );
}
