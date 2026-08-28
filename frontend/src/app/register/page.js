"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useAuthStore from "../../store/authStore";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuthStore();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      await register(name, email, password);
      router.push("/chat");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        background: "var(--bg-primary)",
        transition: "var(--transition-theme)",
      }}
    >
      <div
        className="custom-card"
        style={{
          width: "100%",
          maxWidth: "420px",
          padding: "2.5rem",
          borderRadius: "var(--radius-custom)",
          backgroundColor: "var(--bg-surface)",
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "var(--radius-custom)",
              background: "var(--color-accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.5rem",
              margin: "0 auto 1rem",
              boxShadow: "var(--shadow-custom)",
              color: "var(--bg-primary)",
            }}
          >
            🧠
          </div>
          <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "0.25rem", fontFamily: "var(--font-display)", color: "var(--color-ink)" }}>
            Create your account
          </h1>
          <p style={{ color: "var(--color-muted)", fontSize: "0.875rem" }}>
            Join <span style={{ fontWeight: 600, color: "var(--color-accent)" }}>DocuMind AI</span>
          </p>
        </div>

        {/* Error */}
        {error && (
          <div
            style={{
              padding: "0.75rem 1rem",
              borderRadius: "var(--radius-custom)",
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.2)",
              color: "#ef4444",
              fontSize: "0.8125rem",
              marginBottom: "1.25rem",
            }}
          >
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label
              htmlFor="register-name"
              style={{ display: "block", fontSize: "0.8125rem", color: "var(--color-muted)", marginBottom: "0.375rem", fontWeight: 500 }}
            >
              Full Name
            </label>
            <input
              id="register-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              className="input-custom"
              style={{ borderRadius: "var(--radius-custom)" }}
              required
              minLength={2}
              autoComplete="name"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              style={{ display: "block", fontSize: "0.8125rem", color: "var(--color-muted)", marginBottom: "0.375rem", fontWeight: 500 }}
            >
              Email
            </label>
            <input
              id="register-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-custom"
              style={{ borderRadius: "var(--radius-custom)" }}
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              style={{ display: "block", fontSize: "0.8125rem", color: "var(--color-muted)", marginBottom: "0.375rem", fontWeight: 500 }}
            >
              Password
            </label>
            <input
              id="register-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="input-custom"
              style={{ borderRadius: "var(--radius-custom)" }}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>

          <div>
            <label
              htmlFor="register-confirm"
              style={{ display: "block", fontSize: "0.8125rem", color: "var(--color-muted)", marginBottom: "0.375rem", fontWeight: 500 }}
            >
              Confirm Password
            </label>
            <input
              id="register-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat your password"
              className="input-custom"
              style={{ borderRadius: "var(--radius-custom)" }}
              required
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            className="btn-primary-custom"
            disabled={loading}
            style={{ marginTop: "0.5rem", padding: "0.75rem", fontSize: "0.9375rem", borderRadius: "var(--radius-custom)" }}
          >
            {loading ? (
              <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
                <span className="animate-spin" style={{
                  width: "16px", height: "16px",
                  border: "2px solid rgba(255,255,255,0.3)",
                  borderTop: "2px solid var(--bg-primary)",
                  borderRadius: "50%",
                  display: "inline-block",
                }} />
                Creating account...
              </span>
            ) : (
              "Create account"
            )}
          </button>
        </form>

        {/* Login link */}
        <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.8125rem", color: "var(--color-muted)" }}>
          Already have an account?{" "}
          <Link
            href="/login"
            style={{
              color: "var(--color-accent)",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
