"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import ProtectedRoute from "../../components/ProtectedRoute";
import Navbar from "../../components/Navbar";
import ChatMessage from "../../components/ChatMessage";
import AgentTracePanel from "../../components/AgentTracePanel";
import useChatStore from "../../store/chatStore";

export default function ChatPage() {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  
  const {
    messages,
    isSending,
    error,
    sendMessage,
    newConversation,
    clearError,
  } = useChatStore();

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  // Focus input on load
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;

    const question = input.trim();
    setInput("");

    try {
      await sendMessage(question);
    } catch {
      // Error is handled in the store
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Motion variants for empty-state stagger animation
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 15 },
    show: { opacity: 1, y: 0, transition: { type: "tween", duration: 0.35, ease: "easeOut" } },
  };

  return (
    <ProtectedRoute>
      <div style={{ display: "flex", flexDirection: "column", height: "100vh", backgroundColor: "var(--bg-primary)" }}>
        <Navbar />

        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Messages area */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "1.5rem",
            }}
          >
            <div style={{ maxWidth: "900px", margin: "0 auto" }}>
              <AnimatePresence mode="wait">
                {messages.length === 0 ? (
                  /* Redesigned Staggered Empty State */
                  <motion.div
                    key="empty-state"
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    exit={{ opacity: 0 }}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      minHeight: "60vh",
                      textAlign: "center",
                    }}
                  >
                    {/* Logo container */}
                    <motion.div
                      variants={itemVariants}
                      style={{
                        width: "64px",
                        height: "64px",
                        borderRadius: "var(--radius-custom)",
                        background: "var(--color-accent)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "2rem",
                        marginBottom: "1.5rem",
                        boxShadow: "var(--shadow-custom)",
                        color: "var(--bg-primary)",
                      }}
                    >
                      🧠
                    </motion.div>

                    {/* Title */}
                    <motion.h2
                      variants={itemVariants}
                      style={{
                        fontSize: "1.75rem",
                        fontWeight: 700,
                        fontFamily: "var(--font-display)",
                        marginBottom: "0.5rem",
                        color: "var(--color-ink)",
                      }}
                    >
                      Ask DocuMind
                    </motion.h2>

                    {/* Description */}
                    <motion.p
                      variants={itemVariants}
                      style={{
                        color: "var(--color-muted)",
                        fontSize: "0.9375rem",
                        maxWidth: "480px",
                        lineHeight: 1.6,
                        marginBottom: "2rem",
                      }}
                    >
                      Ask questions about your uploaded documentation. The system will plan search queries, retrieve relevant passages, and synthesize an answer with citations.
                    </motion.p>

                    {/* Suggestion chips */}
                    <motion.div
                      variants={itemVariants}
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "0.5rem",
                        justifyContent: "center",
                        maxWidth: "600px",
                      }}
                    >
                      {[
                        "How do I get started?",
                        "What are the main features?",
                        "Show me an example",
                        "Explain the architecture",
                      ].map((suggestion) => (
                        <motion.button
                          key={suggestion}
                          onClick={() => setInput(suggestion)}
                          whileHover={shouldReduceMotion ? {} : { scale: 1.02, borderColor: "var(--color-accent)" }}
                          transition={{ duration: 0.15, ease: "easeOut" }}
                          className="btn-secondary-custom"
                          style={{
                            fontSize: "0.8125rem",
                            padding: "0.5rem 1rem",
                            borderRadius: "var(--radius-custom)",
                            backgroundColor: "var(--bg-surface)",
                          }}
                        >
                          {suggestion}
                        </motion.button>
                      ))}
                    </motion.div>
                  </motion.div>
                ) : (
                  /* Messages List */
                  <motion.div
                    key="chat-messages"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}
                  >
                    {messages.map((message, index) => (
                      <ChatMessage key={message.id || index} message={message} index={index} />
                    ))}

                    {/* Pipeline trace loading indicator */}
                    {isSending && (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.75rem",
                          padding: "1rem 0",
                          maxWidth: "85%",
                        }}
                      >
                        {/* Always-visible ambient pipeline trace strip for the incoming response */}
                        <AgentTracePanel isSimulating={true} />
                        
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "0.75rem",
                            width: "fit-content",
                          }}
                        >
                          <div
                            style={{
                              width: "32px",
                              height: "32px",
                              borderRadius: "var(--radius-custom)",
                              background: "var(--color-accent-subtle)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "0.875rem",
                              color: "var(--color-accent)",
                              border: "1px solid var(--color-accent-border)",
                              fontWeight: 600,
                            }}
                          >
                            DM
                          </div>
                          <div
                            style={{
                              padding: "0.75rem 1rem",
                              borderRadius: "var(--radius-custom)",
                              background: "var(--bg-surface)",
                              border: "1px solid var(--color-border)",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                            }}
                          >
                            <div style={{ display: "flex", gap: "4px" }}>
                              <span className="typing-dot" style={{ backgroundColor: "var(--color-accent)" }} />
                              <span className="typing-dot" style={{ backgroundColor: "var(--color-accent)" }} />
                              <span className="typing-dot" style={{ backgroundColor: "var(--color-accent)" }} />
                            </div>
                            <span style={{ fontSize: "0.75rem", color: "var(--color-muted)", marginLeft: "0.25rem" }}>
                              Processing pipeline stage...
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Error bar */}
          {error && (
            <div
              style={{
                padding: "0.625rem 1rem",
                background: "rgba(239, 68, 68, 0.08)",
                borderTop: "1px solid rgba(239, 68, 68, 0.15)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "0.75rem",
              }}
            >
              <span style={{ color: "#ef4444", fontSize: "0.8125rem" }}>❌ {error}</span>
              <button
                onClick={clearError}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#ef4444",
                  cursor: "pointer",
                  fontSize: "0.75rem",
                  textDecoration: "underline",
                }}
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Input area */}
          <div
            style={{
              padding: "1rem 1.5rem 1.25rem",
              borderTop: "1px solid var(--color-border)",
              background: "var(--bg-surface)",
              transition: "var(--transition-theme)",
            }}
          >
            <div style={{ maxWidth: "900px", margin: "0 auto" }}>
              <form onSubmit={handleSubmit} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-end" }}>
                <div style={{ flex: 1, position: "relative" }}>
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask a question about your documentation..."
                    rows={1}
                    disabled={isSending}
                    className="input-custom"
                    style={{
                      width: "100%",
                      borderRadius: "var(--radius-custom)",
                      resize: "none",
                      lineHeight: 1.5,
                    }}
                  />
                </div>

                <div style={{ display: "flex", gap: "0.5rem" }}>
                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={newConversation}
                      className="btn-secondary-custom"
                      style={{ padding: "0.75rem", borderRadius: "var(--radius-custom)", width: "38px", height: "38px" }}
                      title="New conversation"
                    >
                      ✨
                    </button>
                  )}

                  <button
                    type="submit"
                    className="btn-primary-custom"
                    disabled={!input.trim() || isSending}
                    style={{
                      padding: "0.75rem 1.25rem",
                      borderRadius: "var(--radius-custom)",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.375rem",
                      height: "38px",
                    }}
                  >
                    {isSending ? (
                      <span className="animate-spin" style={{
                        width: "14px", height: "14px",
                        border: "2px solid rgba(255,255,255,0.3)",
                        borderTop: "2px solid var(--bg-primary)",
                        borderRadius: "50%",
                        display: "inline-block",
                      }} />
                    ) : (
                      "Send"
                    )}
                  </button>
                </div>
              </form>

              <p style={{
                textAlign: "center",
                marginTop: "0.5rem",
                fontSize: "0.6875rem",
                color: "var(--color-muted)",
              }}>
                DocuMind AI answers strictly from your uploaded documentation. Press Enter to send.
              </p>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
