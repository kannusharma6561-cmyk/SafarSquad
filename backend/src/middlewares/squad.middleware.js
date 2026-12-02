import Trip from "../models/Trip.model.js";

export const isSquadMember = async (req, res, next) => {
  try {
    const tripId = req.params.tripId || req.params.id;
    const trip = await Trip.findById(tripId);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const userId = req.user._id.toString();
    const isHost = trip.host.toString() === userId;
    const isMember = trip.members.some((memberId) => memberId.toString() === userId);

    if (!isHost && !isMember) {
      return res.status(403).json({ message: "Access denied: Only squad members or host can access this" });
    }

    req.trip = trip;
    next();
  } catch (error) {
    next(error);
  }
};