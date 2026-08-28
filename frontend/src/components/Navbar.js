"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import useAuthStore from "../store/authStore";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  if (!isAuthenticated) return null;

  const navLinks = [
    { href: "/chat", label: "Chat", icon: "💬" },
    { href: "/documents", label: "Documents", icon: "📄" },
    { href: "/history", label: "History", icon: "🕐" },
  ];

  return (
    <nav className="glass" style={{
      position: "sticky",
      top: 0,
      zIndex: 50,
      borderBottom: "1px solid var(--color-border)",
      padding: "0 1.5rem",
      backgroundColor: "var(--bg-surface)",
      transition: "var(--transition-theme)",
    }}>
      <div style={{
        maxWidth: "1400px",
        margin: "0 auto",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: "64px",
      }}>
        {/* Logo */}
        <Link href="/chat" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div style={{
            width: "32px",
            height: "32px",
            borderRadius: "var(--radius-custom)",
            backgroundColor: "var(--color-accent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1rem",
            color: "var(--bg-primary)",
            fontWeight: 700,
          }}>
            DM
          </div>
          <span style={{
            fontSize: "1.125rem",
            fontWeight: 700,
            fontFamily: "var(--font-display)",
            letterSpacing: "-0.02em",
            color: "var(--color-ink)",
          }}>
            DocuMind
            <span style={{ color: "var(--color-accent)", fontWeight: 400, marginLeft: "2px" }}>AI</span>
          </span>
        </Link>

        {/* Nav Links */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.375rem",
                  padding: "0.375rem 0.75rem",
                  borderRadius: "var(--radius-custom)",
                  fontSize: "0.875rem",
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? "var(--color-accent)" : "var(--color-muted)",
                  background: isActive ? "var(--color-accent-subtle)" : "transparent",
                  border: `1px solid ${isActive ? "var(--color-accent-border)" : "transparent"}`,
                  textDecoration: "none",
                  transition: "all 150ms ease",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.target.style.background = "var(--bg-secondary)";
                    e.target.style.color = "var(--color-ink)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.target.style.background = "transparent";
                    e.target.style.color = "var(--color-muted)";
                  }
                }}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Menu (Theme + User + Logout) */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          {/* Theme Toggle */}
          {mounted && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              style={{
                background: "transparent",
                border: "1px solid var(--color-border)",
                cursor: "pointer",
                padding: "0.375rem",
                width: "32px",
                height: "32px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "var(--radius-custom)",
                color: "var(--color-ink)",
                transition: "all 150ms ease",
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = "var(--bg-secondary)";
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = "transparent";
              }}
              title="Toggle Theme"
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          )}

          {/* User Profile */}
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.375rem 0.75rem",
            borderRadius: "var(--radius-custom)",
            background: "var(--bg-secondary)",
            border: "1px solid var(--color-border)",
          }}>
            <div style={{
              width: "20px",
              height: "20px",
              borderRadius: "3px",
              background: "var(--color-accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.6875rem",
              fontWeight: 700,
              color: "var(--bg-primary)",
            }}>
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <span style={{ fontSize: "0.8125rem", color: "var(--color-ink)", fontWeight: 500 }}>
              {user?.name || "User"}
            </span>
          </div>

          <button
            onClick={handleLogout}
            style={{
              fontSize: "0.8125rem",
              color: "var(--color-muted)",
              background: "transparent",
              border: "1px solid var(--color-border)",
              cursor: "pointer",
              padding: "0.375rem 0.75rem",
              borderRadius: "var(--radius-custom)",
              transition: "all 150ms ease",
            }}
            onMouseEnter={(e) => {
              e.target.style.color = "#ef4444";
              e.target.style.background = "rgba(239, 68, 68, 0.08)";
              e.target.style.borderColor = "rgba(239, 68, 68, 0.2)";
            }}
            onMouseLeave={(e) => {
              e.target.style.color = "var(--color-muted)";
              e.target.style.background = "transparent";
              e.target.style.borderColor = "var(--color-border)";
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
