"use client";
import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function AgentTracePanel({ trace, isSimulating = false }) {
  const [activeNode, setActiveNode] = useState(null); // 'planner' | 'retriever' | 'synthesizer' | null
  const [expandedNode, setExpandedNode] = useState(null); // 'planner' | 'retriever' | 'synthesizer' | null
  const shouldReduceMotion = useReducedMotion();

  // Simulate pipeline sequence if loading
  useEffect(() => {
    if (!isSimulating) {
      setActiveNode(null);
      return;
    }

    // Phase transitions during loading
    setActiveNode("planner");
    
    const t1 = setTimeout(() => {
      setActiveNode("retriever");
    }, 1500);

    const t2 = setTimeout(() => {
      setActiveNode("synthesizer");
    }, 3500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isSimulating]);

  // Determine the status of a specific node
  const getNodeStatus = (nodeName) => {
    if (isSimulating) {
      if (activeNode === nodeName) return "active";
      if (nodeName === "planner" && activeNode !== "planner") return "completed";
      if (nodeName === "retriever" && activeNode === "synthesizer") return "completed";
      return "pending";
    }
    return "completed";
  };

  const steps = [
    {
      id: "planner",
      label: "Planner",
      icon: "📋",
      duration: trace?.planner?.durationMs,
      details: trace?.planner && (
        <div className="font-mono-custom" style={{ fontSize: "0.75rem", lineHeight: 1.5 }}>
          <p style={{ marginBottom: "0.5rem" }}>
            <strong>Reasoning:</strong> {trace.planner.reasoning}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem", marginTop: "0.5rem" }}>
            {trace.planner.subQueries?.map((q, i) => (
              <span
                key={i}
                style={{
                  padding: "0.25rem 0.5rem",
                  borderRadius: "var(--radius-custom)",
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--color-border)",
                  fontSize: "0.7rem",
                  color: "var(--color-accent)",
                }}
              >
                {q}
              </span>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "retriever",
      label: "Retriever",
      icon: "🔍",
      duration: trace?.retriever?.durationMs,
      details: trace?.retriever && (
        <div className="font-mono-custom" style={{ fontSize: "0.75rem", lineHeight: 1.5 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
            {trace.retriever.results?.map((r, i) => (
              <div key={i} style={{ padding: "0.25rem 0.5rem", background: "var(--bg-secondary)", border: "1px solid var(--color-border)" }}>
                Query: <span style={{ color: "var(--color-accent)" }}>&quot;{r.query}&quot;</span> → <strong>{r.chunkCount}</strong> chunks found
              </div>
            ))}
          </div>
          <p style={{ marginTop: "0.5rem", color: "var(--color-accent)", fontWeight: 600 }}>
            Merged Unique Chunks: {trace.retriever.mergedChunkCount}
          </p>
        </div>
      ),
    },
    {
      id: "synthesizer",
      label: "Synthesizer",
      icon: "✍️",
      duration: trace?.synthesizer?.durationMs,
      details: trace?.synthesizer && (
        <div className="font-mono-custom" style={{ fontSize: "0.75rem", lineHeight: 1.5 }}>
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            <span>
              Confidence:{" "}
              <span
                className={`badge-custom ${
                  trace.synthesizer.confidence === "high"
                    ? "badge-custom-success"
                    : trace.synthesizer.confidence === "medium"
                    ? "badge-custom-warning"
                    : "badge-custom-error"
                }`}
                style={{ fontSize: "0.7rem", borderRadius: "3px" }}
              >
                {trace.synthesizer.confidence}
              </span>
            </span>
            <span>
              Citations Used: <strong>{trace.synthesizer.sourceCount}</strong>
            </span>
          </div>
        </div>
      ),
    },
  ];

  // Animation values
  const pulseScale = shouldReduceMotion ? 1 : [1, 1.05, 1];
  const pulseTransition = shouldReduceMotion
    ? {}
    : { repeat: Infinity, duration: 1.5, ease: "easeInOut" };

  return (
    <div style={{ margin: "0.75rem 0" }}>
      {/* Labeled nodes strip */}
      <div style={{
        position: "relative",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        maxWidth: "500px",
        margin: "0 auto 0.75rem",
        padding: "0.5rem 0",
      }}>
        {/* Connecting line */}
        <div style={{
          position: "absolute",
          top: "50%",
          left: "10%",
          right: "10%",
          height: "2px",
          backgroundColor: "var(--color-border)",
          transform: "translateY(-50%)",
          zIndex: 0,
        }} />

        {steps.map((step, idx) => {
          const status = getNodeStatus(step.id);
          const isActive = status === "active";
          const isCompleted = status === "completed";
          const isPending = status === "pending";

          let nodeBg = "var(--bg-surface)";
          let nodeBorder = "var(--color-border)";
          let textColor = "var(--color-muted)";
          let nodeScale = 1;

          if (isActive) {
            nodeBg = "var(--color-accent-subtle)";
            nodeBorder = "var(--color-accent)";
            textColor = "var(--color-accent)";
            nodeScale = 1.05;
          } else if (isCompleted) {
            nodeBg = "var(--color-accent)";
            nodeBorder = "var(--color-accent)";
            textColor = "var(--color-ink)";
          }

          return (
            <div
              key={step.id}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                zIndex: 1,
                cursor: isSimulating ? "default" : "pointer",
                width: "80px",
              }}
              onClick={() => {
                if (!isSimulating) {
                  setExpandedNode(expandedNode === step.id ? null : step.id);
                }
              }}
            >
              {/* Node bubble */}
              <motion.div
                animate={isActive ? { scale: pulseScale } : { scale: nodeScale }}
                transition={isActive ? pulseTransition : { duration: 0.15 }}
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "var(--radius-custom)",
                  backgroundColor: nodeBg,
                  border: `2px solid ${nodeBorder}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.125rem",
                  color: isCompleted ? "var(--bg-primary)" : "var(--color-ink)",
                  boxShadow: isActive ? "0 0 12px var(--color-accent-border)" : "none",
                  transition: "var(--transition-theme), border-color 200ms ease, background-color 200ms ease",
                }}
              >
                {isCompleted ? "✓" : step.icon}
              </motion.div>

              {/* Labeled Step */}
              <span style={{
                fontSize: "0.75rem",
                fontWeight: 600,
                marginTop: "0.375rem",
                color: textColor,
                textAlign: "center",
                fontFamily: "var(--font-display)",
                transition: "color 200ms ease",
              }}>
                {step.label}
              </span>
              {step.duration && !isSimulating && (
                <span style={{
                  fontSize: "0.6rem",
                  color: "var(--color-muted)",
                  fontFamily: "var(--font-mono)",
                }}>
                  {step.duration}ms
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Expanded Detail Panel */}
      {expandedNode && !isSimulating && (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          style={{
            padding: "0.875rem",
            backgroundColor: "var(--bg-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-custom)",
            boxShadow: "var(--shadow-custom)",
            marginTop: "0.5rem",
          }}
        >
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid var(--color-border)",
            paddingBottom: "0.375rem",
            marginBottom: "0.625rem",
          }}>
            <span style={{
              fontSize: "0.75rem",
              fontWeight: 700,
              fontFamily: "var(--font-display)",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              color: "var(--color-accent)",
            }}>
              {expandedNode} stage logs
            </span>
            <button
              onClick={() => setExpandedNode(null)}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--color-muted)",
                cursor: "pointer",
                fontSize: "0.75rem",
              }}
            >
              ✕
            </button>
          </div>
          {steps.find((s) => s.id === expandedNode)?.details}
        </motion.div>
      )}
    </div>
  );
}
