import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Compass, Search, Sparkles } from "lucide-react";
import { getAllTrips } from "../services/tripService";
import TripCard from "../components/TripCard";

const VIBES = ["All", "Roadtrip", "Trekking", "Backpacking", "Weekend"];
const QUICK_DESTINATIONS = ["Spiti", "Manali", "Kasol", "Ladakh", "Goa"];

export default function HomePage() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedVibe, setSelectedVibe] = useState("All");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await getAllTrips();
        if (active) setTrips(list);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Could not load trips. Make sure backend is running on port 5000."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filteredTrips = useMemo(() => {
    return trips.filter((t) => {
      const matchesVibe =
        selectedVibe === "All" ||
        (t.vibeTag || "").toLowerCase() === selectedVibe.toLowerCase();
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        (t.title || "").toLowerCase().includes(q) ||
        (t.destination || "").toLowerCase().includes(q);
      return matchesVibe && matchesQuery;
    });
  }, [trips, selectedVibe, query]);

  const handleExploreClick = (e) => {
    e.preventDefault();
    document
      .getElementById("open-squads")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main>
      <section className="hero-editorial">
        <div className="container hero-grid">
          <div className="fade-in">
            <span className="eyebrow">
              <Sparkles size={13} />
              Explore Open Squads • India
            </span>
            <h1 className="hero-title">
              Where are we heading next, <em>and with whom?</em>
            </h1>
            <p className="hero-copy">
              Browse active roadtrips, treks, and backpacking squads across
              India. Split cabs and homestays fairly, and plan together in the
              trip lobby.
            </p>

            <form onSubmit={handleExploreClick} className="hero-search-bar">
              <Search
                size={17}
                style={{
                  alignSelf: "center",
                  marginLeft: "8px",
                  color: "var(--ink-muted)",
                  flexShrink: 0,
                }}
              />
              <input
                type="search"
                className="hero-search-input"
                placeholder="Search destination (Spiti, Manali, Kasol...)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Explore
                <ArrowRight size={15} />
              </button>
            </form>

            <div className="filter-strip" style={{ marginBottom: "18px" }}>
              {QUICK_DESTINATIONS.map((place) => {
                const active = query.toLowerCase() === place.toLowerCase();
                return (
                  <button
                    key={place}
                    type="button"
                    onClick={() => setQuery(active ? "" : place)}
                    className={`filter-pill ${active ? "active" : ""}`}
                    style={{ padding: "5px 12px", fontSize: "var(--text-xs)" }}
                  >
                    {place}
                  </button>
                );
              })}
            </div>

            <div className="hero-actions">
              <Link to="/create-trip" className="btn btn-outline">
                + Host a Trip
              </Link>
              <a href="#open-squads" className="btn btn-outline">
                See All Departures ({trips.length})
              </a>
            </div>

            <div className="hero-proof">
              <div className="hero-proof-item">
                <strong>Clear Split</strong>
                Per-head ₹ budget upfront
              </div>
              <div className="hero-proof-item">
                <strong>Host Vetted</strong>
                Join requests before entry
              </div>
              <div className="hero-proof-item">
                <strong>Live Lobby</strong>
                Coordinate route &amp; gear
              </div>
            </div>
          </div>

          <aside className="postcard fade-in">
            <div className="postcard-media">
              <img
                src="https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=80"
                alt="Spiti Valley mountain highway"
              />
              <span className="postcard-tag">
                <Compass size={13} />
                Spotlight Route • Himachal
              </span>
            </div>
            <div className="postcard-body">
              <div className="postcard-route">
                <h3>Chandigarh → Kaza &amp; Spiti Loop</h3>
                <span className="trip-budget">₹12,000/head</span>
              </div>
              <div className="postcard-meta">
                <span className="meta-chip">8 Days • Roadtrip</span>
                <span className="meta-chip">Max 5 Seats</span>
                <span className="meta-chip">Shared SUV &amp; Stays</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section id="open-squads" style={{ padding: "36px 0 72px" }}>
        <div className="container">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              marginBottom: "18px",
            }}
          >
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: "var(--text-xl)",
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                }}
              >
                Explore Departures
              </h2>
            </div>

            {query && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setQuery("")}
              >
                Clear "{query}"
              </button>
            )}
          </div>

          <div className="filter-strip">
            {VIBES.map((vibe) => (
              <button
                key={vibe}
                type="button"
                onClick={() => setSelectedVibe(vibe)}
                className={`filter-pill ${
                  selectedVibe === vibe ? "active" : ""
                }`}
              >
                {vibe}
              </button>
            ))}
          </div>

          {loading ? (
            <p style={{ color: "var(--ink-secondary)" }}>
              Finding open squads...
            </p>
          ) : error ? (
            <div
              style={{
                padding: "16px",
                backgroundColor: "var(--accent-secondary-soft)",
                border: "1px solid var(--accent-secondary)",
                borderRadius: "var(--radius-md)",
                color: "var(--ink-primary)",
              }}
            >
              {error}
            </div>
          ) : filteredTrips.length === 0 ? (
            <div
              style={{
                padding: "36px 20px",
                textAlign: "center",
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--border-hairline)",
                borderRadius: "var(--radius-lg)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <p style={{ margin: "0 0 12px", fontWeight: 600 }}>
                No matching squads found right now.
              </p>
              <Link to="/create-trip" className="btn btn-primary">
                Host the First Trip
              </Link>
            </div>
          ) : (
            <div className="trip-grid">
              {filteredTrips.map((trip) => (
                <TripCard key={trip._id} trip={trip} />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}