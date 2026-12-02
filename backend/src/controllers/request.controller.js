import JoinRequest from "../models/JoinRequest.model.js";
import Trip from "../models/Trip.model.js";

export const sendJoinRequest = async (req, res, next) => {
  try {
    const { tripId } = req.params;
    const { note } = req.body;

    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    if (trip.host.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Host cannot send join request to own trip" });
    }

    if (trip.status === "full" || trip.members.length >= trip.maxSquadSize) {
      return res.status(400).json({ message: "Squad is already full" });
    }

    const alreadyMember = trip.members.some((id) => id.toString() === req.user._id.toString());
    if (alreadyMember) {
      return res.status(400).json({ message: "You are already a member of this squad" });
    }

    const existingReq = await JoinRequest.findOne({ trip: tripId, user: req.user._id });
    if (existingReq) {
      return res.status(400).json({ message: "You already sent a request for this trip" });
    }

    const joinRequest = await JoinRequest.create({
      trip: tripId,
      user: req.user._id,
      note: note || "Hey! Would love to join this squad.",
    });

    res.status(201).json({ joinRequest });
  } catch (error) {
    next(error);
  }
};

export const getTripRequests = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.tripId);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    if (trip.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only host can view join requests" });
    }

    const requests = await JoinRequest.find({ trip: req.params.tripId })
      .populate("user", "name bio city avatar travelVibes")
      .sort({ createdAt: -1 });

    res.status(200).json({ requests });
  } catch (error) {
    next(error);
  }
};

export const getMyRequests = async (req, res, next) => {
  try {
    const requests = await JoinRequest.find({ user: req.user._id })
      .populate("trip", "title destination startDate endDate status")
      .sort({ createdAt: -1 });

    res.status(200).json({ requests });
  } catch (error) {
    next(error);
  }
};

export const respondToRequest = async (req, res, next) => {
  try {
    const { requestId } = req.params;
    const { action } = req.body;

    if (!["accepted", "rejected"].includes(action)) {
      return res.status(400).json({ message: "Action must be 'accepted' or 'rejected'" });
    }

    const joinRequest = await JoinRequest.findById(requestId);
    if (!joinRequest) {
      return res.status(404).json({ message: "Join request not found" });
    }

    const trip = await Trip.findById(joinRequest.trip);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    if (trip.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only host can respond to join requests" });
    }

    if (joinRequest.status !== "pending") {
      return res.status(400).json({ message: `Request already ${joinRequest.status}` });
    }

    joinRequest.status = action;
    await joinRequest.save();

    if (action === "accepted") {
      const alreadyMember = trip.members.some((id) => id.toString() === joinRequest.user.toString());
      if (!alreadyMember && trip.members.length < trip.maxSquadSize) {
        trip.members.push(joinRequest.user);
      }
      if (trip.members.length >= trip.maxSquadSize) {
        trip.status = "full";
      }
      await trip.save();
    }

    res.status(200).json({ joinRequest, trip });
  } catch (error) {
    next(error);
  }
};