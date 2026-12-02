import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";

const VIBE_OPTIONS = ["Roadtrip", "Trekking", "Backpacking", "Weekend", "Camping"];

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    city: "",
    travelVibes: ["Roadtrip"],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const toggleVibe = (vibe) => {
    setForm((prev) => {
      const exists = prev.travelVibes.includes(vibe);
      return {
        ...prev,
        travelVibes: exists
          ? prev.travelVibes.filter((v) => v !== vibe)
          : [...prev.travelVibes, vibe],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data =
        mode === "login"
          ? await loginUser({ email: form.email, password: form.password })
          : await registerUser(form);
      saveSession(data);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Authentication failed. Check credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container" style={{ padding: "54px 24px 80px" }}>
      <div
        className="fade-in"
        style={{
          maxWidth: "460px",
          margin: "0 auto",
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-hairline)",
          borderRadius: "var(--radius-lg)",
          padding: "32px",
        }}
      >
        <span className="eyebrow">Traveler Pass</span>
        <h1
          style={{
            margin: "12px 0 6px",
            fontFamily: "var(--font-serif)",
            fontSize: "1.85rem",
            fontWeight: 500,
          }}
        >
          {mode === "login"
            ? "Welcome back to SafarSquad"
            : "Create your traveler profile"}
        </h1>
        <p
          style={{
            margin: "0 0 22px",
            fontSize: "var(--text-sm)",
            color: "var(--ink-secondary)",
          }}
        >
          {mode === "login"
            ? "Sign in to manage your trips, join requests, and squad lobbies."
            : "Set your home city and travel pace so squad hosts know your style."}
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "6px",
            padding: "4px",
            backgroundColor: "var(--bg-subtle)",
            borderRadius: "var(--radius-sm)",
            marginBottom: "22px",
          }}
        >
          {["login", "register"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setMode(tab);
                setError("");
              }}
              className="btn"
              style={{
                backgroundColor: mode === tab ? "var(--bg-surface)" : "transparent",
                borderColor:
                  mode === tab ? "var(--border-hairline)" : "transparent",
                fontWeight: mode === tab ? 600 : 400,
              }}
            >
              {tab === "login" ? "Sign In" : "Create Account"}
            </button>
          ))}
        </div>

        {error && (
          <div
            style={{
              padding: "10px 12px",
              marginBottom: "16px",
              borderRadius: "var(--radius-sm)",
              backgroundColor: "var(--accent-primary-soft)",
              color: "var(--accent-primary-hover)",
              fontSize: "var(--text-sm)",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "15px" }}>
          {mode === "register" && (
            <>
              <div className="field">
                <label>Full Name</label>
                <input
                  type="text"
                  className="input"
                  required
                  placeholder="Enter your name here"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Home City</label>
                <input
                  type="text"
                  className="input"
                  required
                  placeholder="Shimla / Chandigarh / Delhi"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>
            </>
          )}

          <div className="field">
            <label>Email Address</label>
            <input
              type="email"
              className="input"
              required
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              type="password"
              className="input"
              required
              minLength={6}
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </div>

          {mode === "register" && (
            <div className="field">
              <label>Preferred Travel Vibes</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {VIBE_OPTIONS.map((vibe) => {
                  const active = form.travelVibes.includes(vibe);
                  return (
                    <button
                      key={vibe}
                      type="button"
                      onClick={() => toggleVibe(vibe)}
                      className="btn"
                      style={{
                        padding: "5px 11px",
                        borderRadius: "var(--radius-pill)",
                        fontSize: "var(--text-xs)",
                        backgroundColor: active
                          ? "var(--accent-secondary-soft)"
                          : "var(--bg-surface)",
                        borderColor: active
                          ? "var(--accent-secondary)"
                          : "var(--border-strong)",
                        color: active
                          ? "var(--accent-secondary)"
                          : "var(--ink-secondary)",
                      }}
                    >
                      {vibe}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: "100%", marginTop: "6px", padding: "12px" }}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Sign In to SafarSquad"
              : "Create Traveler Account"}
          </button>
        </form>
      </div>
    </main>
  );
}