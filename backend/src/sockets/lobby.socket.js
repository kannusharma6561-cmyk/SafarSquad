import Trip from "../models/Trip.model.js";

export const initLobbySocket = (io) => {
  io.on("connection", (socket) => {
    socket.on("join_lobby", async ({ tripId, userId }) => {
      try {
        const trip = await Trip.findById(tripId);
        if (!trip) return;

        const isAllowed =
          trip.host.toString() === String(userId) ||
          trip.members.some((m) => m.toString() === String(userId));

        if (!isAllowed) {
          socket.emit("lobby_error", { message: "Not authorized for this squad lobby" });
          return;
        }

        socket.join(`trip_${tripId}`);
      } catch (err) {
        console.error("join_lobby error:", err.message);
      }
    });

    socket.on("send_message", async ({ tripId, senderId, text }) => {
      try {
        if (!text || !text.trim()) return;

        const trip = await Trip.findById(tripId);
        if (!trip) return;

        const isAllowed =
          trip.host.toString() === String(senderId) ||
          trip.members.some((m) => m.toString() === String(senderId));

        if (!isAllowed) return;

        trip.messages.push({ sender: senderId, text: text.trim() });
        await trip.save();

        const populatedTrip = await Trip.findById(tripId).populate("messages.sender", "name avatar");
        const latestMessage = populatedTrip.messages[populatedTrip.messages.length - 1];

        io.to(`trip_${tripId}`).emit("new_message", latestMessage);
      } catch (err) {
        console.error("send_message error:", err.message);
      }
    });

    socket.on("poll_updated", ({ tripId, polls }) => {
      io.to(`trip_${tripId}`).emit("poll_updated", polls);
    });
  });
};