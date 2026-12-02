import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { socket } from "../services/socket";
import { useAuth } from "../context/AuthContext";

export default function LobbyChat({ tripId, initialMessages = [] }) {
  const { user, isAuthenticated } = useAuth();
  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState("");
  const [lobbyError, setLobbyError] = useState("");

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useEffect(() => {
    if (!tripId) return;

    const userId = user?._id || user?.id;
    if (userId) {
      socket.emit("join_lobby", { tripId, userId });
    }

    const handleNewMessage = (message) => {
      setLobbyError("");
      setMessages((prev) => [...prev, message]);
    };

    const handleLobbyError = (err) => {
      setLobbyError(err?.message || "Unable to join lobby");
    };

    socket.on("new_message", handleNewMessage);
    socket.on("lobby_error", handleLobbyError);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("lobby_error", handleLobbyError);
    };
  }, [tripId, user]);

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    const senderId = user?._id || user?.id;
    if (!trimmed || !senderId) return;

    socket.emit("send_message", {
      tripId,
      senderId,
      text: trimmed,
    });
    setText("");
  };

  return (
    <div
      style={{
        backgroundColor: "var(--bg-surface)",
        border: "1px solid var(--border-hairline)",
        borderRadius: "var(--radius-lg)",
        padding: "18px",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      <h3 style={{ margin: "0 0 12px", fontSize: "1.05rem", fontWeight: 700 }}>
        Live Squad Lobby
      </h3>

      {lobbyError && (
        <p
          style={{
            margin: "0 0 10px",
            fontSize: "var(--text-xs)",
            color: "var(--accent-secondary)",
          }}
        >
          {lobbyError}
        </p>
      )}

      <div
        style={{
          maxHeight: "260px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          marginBottom: "12px",
          padding: "10px",
          backgroundColor: "var(--bg-canvas)",
          borderRadius: "var(--radius-md)",
        }}
      >
        {messages.length === 0 ? (
          <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
            No messages yet. Say hi to your squad!
          </p>
        ) : (
          messages.map((msg, idx) => {
            const senderName =
              typeof msg.sender === "object" ? msg.sender?.name : "Member";
            return (
              <div
                key={msg._id || idx}
                style={{
                  padding: "8px 11px",
                  borderRadius: "var(--radius-sm)",
                  backgroundColor: "var(--bg-surface)",
                  border: "1px solid var(--border-hairline)",
                }}
              >
                <div
                  style={{
                    fontSize: "var(--text-xs)",
                    fontWeight: 600,
                    color: "var(--accent-primary)",
                    marginBottom: "2px",
                  }}
                >
                  {senderName}
                </div>
                <div style={{ fontSize: "var(--text-sm)", color: "var(--ink-primary)" }}>
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
      </div>

      {isAuthenticated ? (
        <form onSubmit={handleSend} style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            className="input"
            placeholder="Share pickup point, dates, or gear..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            <Send size={15} />
            Send
          </button>
        </form>
      ) : (
        <p style={{ margin: 0, fontSize: "var(--text-xs)", color: "var(--ink-secondary)" }}>
          Sign in to chat in the squad lobby.
        </p>
      )}
    </div>
  );
}