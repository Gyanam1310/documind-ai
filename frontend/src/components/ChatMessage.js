"use client";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import AgentTracePanel from "./AgentTracePanel";
import SourceCard from "./SourceCard";

export default function ChatMessage({ message, index }) {
  const isUser = message.role === "user";
  const [showSources, setShowSources] = useState(false);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        padding: "0.75rem 0",
      }}
    >
      <div
        style={{
          maxWidth: isUser ? "75%" : "85%",
          display: "flex",
          gap: "0.75rem",
          flexDirection: isUser ? "row-reverse" : "row",
          alignItems: "flex-start",
          width: "100%",
        }}
      >
        {/* Avatar */}
        <div
          style={{
            width: "32px",
            height: "32px",
            minWidth: "32px",
            borderRadius: "var(--radius-custom)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "0.875rem",
            background: isUser
              ? "var(--color-accent-subtle)"
              : "var(--color-accent)",
            border: `1px solid ${
              isUser
                ? "var(--color-accent-border)"
                : "transparent"
            }`,
            color: isUser ? "var(--color-accent)" : "var(--bg-primary)",
            fontWeight: 600,
            transition: "var(--transition-theme)",
          }}
        >
          {isUser ? "👤" : "DM"}
        </div>

        {/* Message Content & Metadata */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Pipeline trace above assistant response - ambient & always visible */}
          {!isUser && message.agentTrace && (
            <div style={{ marginBottom: "0.5rem" }}>
              <AgentTracePanel trace={message.agentTrace} />
            </div>
          )}

          {/* Response Bubble */}
          <div
            style={{
              padding: "0.875rem 1.125rem",
              borderRadius: "var(--radius-custom)",
              background: isUser
                ? "var(--color-accent-subtle)"
                : "var(--bg-surface)",
              border: `1px solid ${
                isUser
                  ? "var(--color-accent-border)"
                  : "var(--color-border)"
              }`,
              fontSize: "0.875rem",
              lineHeight: 1.6,
              color: "var(--color-ink)",
              transition: "var(--transition-theme), border-color 150ms ease",
            }}
          >
            {isUser ? (
              <p style={{ margin: 0 }}>{message.content}</p>
            ) : (
              <div className="markdown-custom">
                <ReactMarkdown>{message.content}</ReactMarkdown>
              </div>
            )}
          </div>

          {/* Citations list toggler */}
          {!isUser && message.sources?.length > 0 && (
            <div style={{ marginTop: "0.5rem", display: "flex", flexDirection: "column", gap: "0.375rem" }}>
              <button
                onClick={() => setShowSources(!showSources)}
                className="font-mono-custom"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.375rem",
                  background: "transparent",
                  border: "none",
                  color: "var(--color-accent)",
                  fontSize: "0.7rem",
                  cursor: "pointer",
                  padding: "0.25rem 0",
                  width: "fit-content",
                  transition: "opacity 150ms ease",
                }}
                onMouseEnter={(e) => e.target.style.opacity = 0.8}
                onMouseLeave={(e) => e.target.style.opacity = 1}
              >
                <span style={{
                  transform: showSources ? "rotate(90deg)" : "rotate(0)",
                  transition: "transform 150ms ease",
                  display: "inline-block",
                }}>▶</span>
                {message.sources.length} cited source{message.sources.length !== 1 ? "s" : ""}
              </button>

              {showSources && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr",
                    gap: "0.5rem",
                    marginTop: "0.25rem",
                  }}
                >
                  {message.sources.map((source, i) => (
                    <SourceCard key={i} source={source} index={i} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
