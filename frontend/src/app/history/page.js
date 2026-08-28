"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "../../components/ProtectedRoute";
import Navbar from "../../components/Navbar";
import useChatStore from "../../store/chatStore";

export default function HistoryPage() {
  const { conversations, isLoading, loadHistory, loadConversation } = useChatStore();
  const router = useRouter();

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleOpenConversation = async (id) => {
    await loadConversation(id);
    router.push("/chat");
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDay < 7) return `${diffDay}d ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const getPreview = (conversation) => {
    const lastMsg = conversation.messages?.filter((m) => m.role === "assistant").pop();
    if (!lastMsg) return "No response yet";
    return lastMsg.content.substring(0, 120) + (lastMsg.content.length > 120 ? "..." : "");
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
                Conversation History
              </h1>
              <p style={{ color: "var(--color-muted)", fontSize: "0.875rem" }}>
                Browse and continue your past conversations.
              </p>
            </div>

            {/* Conversations List */}
            {isLoading ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="skeleton" style={{ height: "88px", borderRadius: "var(--radius-custom)" }} />
                ))}
              </div>
            ) : conversations.length === 0 ? (
              <div
                className="custom-card"
                style={{
                  padding: "3rem",
                  textAlign: "center",
                  borderRadius: "var(--radius-custom)",
                }}
              >
                <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>💬</div>
                <h3 style={{ fontSize: "1.125rem", fontWeight: 600, marginBottom: "0.25rem", fontFamily: "var(--font-display)", color: "var(--color-ink)" }}>
                  No conversations yet
                </h3>
                <p style={{ color: "var(--color-muted)", fontSize: "0.875rem", marginBottom: "1.25rem" }}>
                  Start a new conversation in the Chat page to see your history here.
                </p>
                <button
                  onClick={() => router.push("/chat")}
                  className="btn-primary-custom"
                  style={{ borderRadius: "var(--radius-custom)" }}
                >
                  Start chatting
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.625rem" }}>
                {conversations.map((conv, index) => (
                  <button
                    key={conv._id}
                    onClick={() => handleOpenConversation(conv._id)}
                    className="custom-card"
                    style={{
                      padding: "1.25rem",
                      textAlign: "left",
                      cursor: "pointer",
                      width: "100%",
                      borderRadius: "var(--radius-custom)",
                      backgroundColor: "var(--bg-surface)",
                      display: "block",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                      <h3 style={{
                        fontSize: "0.9rem",
                        fontWeight: 700,
                        fontFamily: "var(--font-display)",
                        color: "var(--color-ink)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        flex: 1,
                        marginRight: "1rem",
                      }}>
                        {conv.title}
                      </h3>
                      <span className="font-mono-custom" style={{ fontSize: "0.7rem", color: "var(--color-muted)", whiteSpace: "nowrap" }}>
                        {formatDate(conv.updatedAt)}
                      </span>
                    </div>

                    <p style={{
                      fontSize: "0.8125rem",
                      color: "var(--color-ink)",
                      opacity: 0.8,
                      lineHeight: 1.5,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      marginBottom: "0.625rem",
                    }}>
                      {getPreview(conv)}
                    </p>

                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                      <span className="badge-custom badge-custom-success" style={{ fontSize: "0.65rem", borderRadius: "3px" }}>
                        💬 {conv.messages?.length || 0} messages
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
