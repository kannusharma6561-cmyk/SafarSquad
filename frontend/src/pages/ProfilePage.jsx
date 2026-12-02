import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getAllTrips, getMyRequests } from "../services/tripService";
import TripCard from "../components/TripCard";

export default function ProfilePage() {
  const { user } = useAuth();
  const [myTrips, setMyTrips] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const currentUserId = user?._id || user?.id;
        const [all, reqs] = await Promise.all([
          getAllTrips(),
          currentUserId ? getMyRequests() : Promise.resolve([]),
        ]);

        const mine = all.filter((t) => {
          const hostField = t.host || t.creator;
          const hostId =
            typeof hostField === "object" ? hostField?._id : hostField;
          return (
            hostId &&
            currentUserId &&
            String(hostId) === String(currentUserId)
          );
        });

        setMyTrips(mine);
        setMyRequests(reqs);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  return (
    <main className="container fade-in" style={{ padding: "44px 24px 80px" }}>
      <section
        style={{
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-hairline)",
          borderRadius: "var(--radius-lg)",
          padding: "28px 32px",
          marginBottom: "32px",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "16px",
        }}
      >
        <div>
          <span className="eyebrow">Traveler Dossier</span>
          <h1
            style={{
              margin: "10px 0 4px",
              fontFamily: "var(--font-serif)",
              fontSize: "1.9rem",
              fontWeight: 500,
            }}
          >
            {user?.name || "Traveler"}
          </h1>
          <p
            style={{
              margin: 0,
              fontSize: "var(--text-sm)",
              color: "var(--ink-secondary)",
            }}
          >
            {user?.city ? `Based in ${user.city} • ` : ""}
            {user?.email}
          </p>
        </div>

        <Link to="/create-trip" className="btn btn-primary">
          + Plan New Trip
        </Link>
      </section>

      <h2
        style={{
          margin: "0 0 18px",
          fontFamily: "var(--font-serif)",
          fontSize: "1.5rem",
          fontWeight: 500,
        }}
      >
        Squads Hosted by You
      </h2>

      {loading ? (
        <p style={{ color: "var(--ink-secondary)" }}>Loading your squads...</p>
      ) : myTrips.length === 0 ? (
        <div
          style={{
            padding: "32px",
            backgroundColor: "var(--bg-surface)",
            border: "1px solid var(--border-hairline)",
            borderRadius: "var(--radius-md)",
            marginBottom: "40px",
          }}
        >
          <p style={{ margin: "0 0 12px", color: "var(--ink-secondary)" }}>
            You haven’t hosted any trips yet.
          </p>
          <Link to="/create-trip" className="btn btn-outline">
            Post Your First Itinerary
          </Link>
        </div>
      ) : (
        <div className="trip-grid" style={{ marginBottom: "44px" }}>
          {myTrips.map((trip) => (
            <TripCard key={trip._id} trip={trip} />
          ))}
        </div>
      )}

      <h2
        style={{
          margin: "0 0 18px",
          fontFamily: "var(--font-serif)",
          fontSize: "1.5rem",
          fontWeight: 500,
        }}
      >
        Your Join Requests ({myRequests.length})
      </h2>

      {loading ? (
        <p style={{ color: "var(--ink-secondary)" }}>Loading requests...</p>
      ) : myRequests.length === 0 ? (
        <div
          style={{
            padding: "28px 32px",
            backgroundColor: "var(--bg-surface)",
            border: "1px solid var(--border-hairline)",
            borderRadius: "var(--radius-md)",
          }}
        >
          <p style={{ margin: "0 0 12px", color: "var(--ink-secondary)" }}>
            You haven’t requested to join any squad yet.
          </p>
          <Link to="/" className="btn btn-outline">
            Explore Open Squads
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {myRequests.map((req) => {
            const trip = req.trip || {};
            const statusColor =
              req.status === "accepted"
                ? "var(--accent-primary)"
                : req.status === "rejected"
                ? "var(--accent-secondary)"
                : "var(--ink-secondary)";

            return (
              <div
                key={req._id}
                style={{
                  backgroundColor: "var(--bg-surface)",
                  border: "1px solid var(--border-hairline)",
                  borderRadius: "var(--radius-md)",
                  padding: "16px 20px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      flexWrap: "wrap",
                    }}
                  >
                    <span style={{ fontWeight: 700, fontSize: "1rem" }}>
                      {trip.title || "Squad Trip"}
                    </span>
                    <span
                      className="meta-chip"
                      style={{
                        color: statusColor,
                        fontWeight: 600,
                        textTransform: "capitalize",
                      }}
                    >
                      {req.status}
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "14px",
                      flexWrap: "wrap",
                      marginTop: "6px",
                      fontSize: "var(--text-xs)",
                      color: "var(--ink-secondary)",
                    }}
                  >
                    {trip.destination && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <MapPin size={13} />
                        {trip.destination}
                      </span>
                    )}
                    {trip.startDate && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <Calendar size={13} />
                        {new Date(trip.startDate).toLocaleDateString("en-IN")}
                      </span>
                    )}
                  </div>

                  {req.note && (
                    <p
                      style={{
                        margin: "6px 0 0",
                        fontSize: "var(--text-xs)",
                        color: "var(--ink-muted)",
                      }}
                    >
                      Note: "{req.note}"
                    </p>
                  )}
                </div>

                {trip._id && (
                  <Link to={`/trips/${trip._id}`} className="btn btn-outline">
                    Open Squad
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}