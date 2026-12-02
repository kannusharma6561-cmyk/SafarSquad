import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Calendar, Check, MapPin, Users, X } from "lucide-react";
import {
  getTripById,
  getTripRequests,
  respondToRequest,
  sendJoinRequest,
} from "../services/tripService";
import { useAuth } from "../context/AuthContext";
import LobbyChat from "../components/LobbyChat";

export default function TripDetailPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [note, setNote] = useState("");
  const [reqMsg, setReqMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [incomingRequests, setIncomingRequests] = useState([]);
  const [actionLoadingId, setActionLoadingId] = useState("");

  const loadTrip = async () => {
    try {
      const data = await getTripById(id);
      setTrip(data);

      const currentUserId = user?._id || user?.id;
      const hostId =
        typeof data?.host === "object" ? data.host?._id : data?.host;

      if (
        currentUserId &&
        hostId &&
        String(currentUserId) === String(hostId)
      ) {
        const reqs = await getTripRequests(id);
        setIncomingRequests(reqs);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Could not load trip details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    setError("");
    loadTrip();
  }, [id, user]);

  const handleJoinSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setReqMsg("");
    try {
      await sendJoinRequest(id, note.trim());
      setNote("");
      setReqMsg("Join request sent to the trip host.");
    } catch (err) {
      setReqMsg(err.response?.data?.message || "Could not send request.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecision = async (requestId, action) => {
    setActionLoadingId(requestId);
    setReqMsg("");
    try {
      await respondToRequest(requestId, action);
      await loadTrip();
    } catch (err) {
      setReqMsg(err.response?.data?.message || "Failed to update request.");
    } finally {
      setActionLoadingId("");
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: "40px 0" }}>
        Loading squad details...
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="container" style={{ padding: "40px 0" }}>
        <p style={{ color: "var(--status-danger)" }}>
          {error || "Trip not found."}
        </p>
      </div>
    );
  }

  const currentUserId = user?._id || user?.id;
  const hostId =
    typeof trip.host === "object" ? trip.host?._id : trip.host;
  const isHost = Boolean(
    currentUserId && hostId && String(currentUserId) === String(hostId)
  );
  const membersCount = Array.isArray(trip.members) ? trip.members.length : 1;
  const maxSeats = trip.maxSquadSize || 5;

  return (
    <main style={{ padding: "32px 0 72px" }}>
      <div className="container trip-detail-layout">
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-hairline)",
              borderRadius: "var(--radius-lg)",
              padding: "24px",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <div className="trip-dest">
              <MapPin size={14} />
              {trip.destination}
            </div>
            <h1 style={{ margin: "6px 0 12px", fontSize: "var(--text-2xl)" }}>
              {trip.title}
            </h1>
            <p style={{ margin: "0 0 18px", color: "var(--ink-secondary)" }}>
              {trip.description}
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <span className="meta-chip">
                <Calendar size={14} />
                {trip.startDate
                  ? new Date(trip.startDate).toLocaleDateString("en-IN")
                  : "Dates TBD"}
              </span>
              <span className="meta-chip">
                <Users size={14} />
                {membersCount} / {maxSeats} Squad Members
              </span>
              <span className="trip-budget">
                ₹{Number(trip.budgetPerPerson || 0).toLocaleString("en-IN")} /
                person
              </span>
            </div>
          </div>

          {isHost ? (
            <div
              style={{
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--border-hairline)",
                borderRadius: "var(--radius-lg)",
                padding: "20px",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <h3
                style={{
                  margin: "0 0 12px",
                  fontSize: "1.05rem",
                  fontWeight: 700,
                }}
              >
                Incoming Join Requests ({incomingRequests.length})
              </h3>

              {reqMsg && (
                <p
                  style={{
                    margin: "0 0 10px",
                    fontSize: "var(--text-xs)",
                    color: "var(--accent-secondary)",
                  }}
                >
                  {reqMsg}
                </p>
              )}

              {incomingRequests.length === 0 ? (
                <p
                  style={{
                    margin: 0,
                    fontSize: "var(--text-sm)",
                    color: "var(--ink-muted)",
                  }}
                >
                  No join requests yet.
                </p>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  {incomingRequests.map((r) => {
                    const senderName =
                      typeof r.user === "object"
                        ? r.user?.name
                        : typeof r.requester === "object"
                        ? r.requester?.name
                        : "Traveler";
                    const isPending = r.status === "pending";

                    return (
                      <div
                        key={r._id}
                        style={{
                          padding: "12px 14px",
                          borderRadius: "var(--radius-md)",
                          backgroundColor: "var(--bg-canvas)",
                          border: "1px solid var(--border-hairline)",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "12px",
                          flexWrap: "wrap",
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontWeight: 600,
                              fontSize: "var(--text-sm)",
                            }}
                          >
                            {senderName}{" "}
                            <span
                              className="meta-chip"
                              style={{ marginLeft: "6px" }}
                            >
                              {r.status || "pending"}
                            </span>
                          </div>
                          {r.note && (
                            <p
                              style={{
                                margin: "4px 0 0",
                                fontSize: "var(--text-xs)",
                                color: "var(--ink-secondary)",
                              }}
                            >
                              "{r.note}"
                            </p>
                          )}
                        </div>

                        {isPending && (
                          <div style={{ display: "flex", gap: "8px" }}>
                            <button
                              type="button"
                              className="btn btn-primary"
                              disabled={actionLoadingId === r._id}
                              onClick={() => handleDecision(r._id, "accepted")}
                            >
                              <Check size={14} />
                              Accept
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline"
                              disabled={actionLoadingId === r._id}
                              onClick={() => handleDecision(r._id, "rejected")}
                            >
                              <X size={14} />
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--border-hairline)",
                borderRadius: "var(--radius-lg)",
                padding: "20px",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <h3
                style={{
                  margin: "0 0 10px",
                  fontSize: "1.05rem",
                  fontWeight: 700,
                }}
              >
                Request a Squad Seat
              </h3>

              {isAuthenticated ? (
                <form
                  onSubmit={handleJoinSubmit}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  <input
                    type="text"
                    className="input"
                    placeholder="Short note (e.g., riding from Chandigarh, comfortable with budget stays)"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? "Sending..." : "Send Join Request"}
                  </button>
                </form>
              ) : (
                <p
                  style={{
                    margin: 0,
                    fontSize: "var(--text-sm)",
                    color: "var(--ink-secondary)",
                  }}
                >
                  Sign in to send a join request to this squad.
                </p>
              )}

              {reqMsg && (
                <p
                  style={{
                    margin: "10px 0 0",
                    fontSize: "var(--text-sm)",
                    color: "var(--accent-primary)",
                    fontWeight: 500,
                  }}
                >
                  {reqMsg}
                </p>
              )}
            </div>
          )}
        </div>

        <LobbyChat tripId={trip._id} initialMessages={trip.messages || []} />
      </div>
    </main>
  );
}