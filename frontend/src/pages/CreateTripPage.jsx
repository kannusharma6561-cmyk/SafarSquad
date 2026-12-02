import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createTrip } from "../services/tripService";

export default function CreateTripPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    destination: "",
    startDate: "",
    endDate: "",
    budgetPerPerson: "",
    maxSquadSize: 4,
    vibeTag: "Roadtrip",
    coverImage: "",
    description: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        coverImage: form.coverImage.trim(),
        budgetPerPerson: Number(form.budgetPerPerson),
        maxSquadSize: Number(form.maxSquadSize),
      };
      if (!payload.coverImage) {
        delete payload.coverImage;
      }

      const created = await createTrip(payload);
      navigate(created?._id ? `/trips/${created._id}` : "/");
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not publish trip. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container" style={{ padding: "44px 24px 80px" }}>
      <div
        className="fade-in"
        style={{
          maxWidth: "680px",
          margin: "0 auto",
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-hairline)",
          borderRadius: "var(--radius-lg)",
          padding: "34px",
        }}
      >
        <span className="eyebrow">Host a Departure</span>
        <h1
          style={{
            margin: "12px 0 6px",
            fontFamily: "var(--font-serif)",
            fontSize: "2rem",
            fontWeight: 500,
          }}
        >
          Publish a Squad Itinerary
        </h1>
        <p
          style={{
            margin: "0 0 26px",
            fontSize: "var(--text-sm)",
            color: "var(--ink-secondary)",
          }}
        >
          Share route dates, expected per-person split in ₹, and the kind of co-travelers you want along.
        </p>

        {error && (
          <div
            style={{
              padding: "12px",
              marginBottom: "18px",
              borderRadius: "var(--radius-sm)",
              backgroundColor: "var(--accent-primary-soft)",
              color: "var(--accent-primary-hover)",
              fontSize: "var(--text-sm)",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "18px" }}>
          <div className="field">
            <label>Trip Headline</label>
            <input
              type="text"
              className="input"
              required
              placeholder="e.g., Shimla Weekend Escape from Chandigarh"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
            }}
          >
            <div className="field">
              <label>Primary Destination</label>
              <input
                type="text"
                className="input"
                required
                placeholder="Shimla / Manali / Spiti Valley"
                value={form.destination}
                onChange={(e) => setForm({ ...form, destination: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Travel Vibe</label>
              <select
                className="select"
                value={form.vibeTag}
                onChange={(e) => setForm({ ...form, vibeTag: e.target.value })}
              >
                <option value="Roadtrip">Roadtrip</option>
                <option value="Trekking">Trekking</option>
                <option value="Backpacking">Backpacking</option>
                <option value="Weekend">Weekend</option>
              </select>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
            }}
          >
            <div className="field">
              <label>Start Date</label>
              <input
                type="date"
                className="input"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              />
            </div>

            <div className="field">
              <label>End Date</label>
              <input
                type="date"
                className="input"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
            }}
          >
            <div className="field">
              <label>Estimated Budget / Person (₹)</label>
              <input
                type="number"
                className="input"
                required
                min={500}
                placeholder="5000"
                value={form.budgetPerPerson}
                onChange={(e) =>
                  setForm({ ...form, budgetPerPerson: e.target.value })
                }
              />
            </div>

            <div className="field">
              <label>Max Squad Size (Including You)</label>
              <input
                type="number"
                className="input"
                required
                min={2}
                max={15}
                value={form.maxSquadSize}
                onChange={(e) => setForm({ ...form, maxSquadSize: e.target.value })}
              />
            </div>
          </div>

          <div className="field">
            <label>Cover Photo URL (Optional — Auto-matched by destination)</label>
            <input
              type="url"
              className="input"
              placeholder="Leave blank for automatic Shimla/mountain photo"
              value={form.coverImage}
              onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
            />
          </div>

          <div className="field">
            <label>Itinerary Plan, Transport & Stay Split</label>
            <textarea
              className="textarea"
              rows={4}
              required
              placeholder="Mention pickup city, mode of travel (shared SUV / Volvo / bikes), stay type, and any must-know notes..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => navigate("/")}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
            >
              {submitting ? "Publishing..." : "Publish Trip Dispatch"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}