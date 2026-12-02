import Trip from "../models/Trip.model.js";

export const getLobbyData = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.tripId)
      .populate("host", "name avatar")
      .populate("members", "name avatar city")
      .populate("messages.sender", "name avatar")
      .populate("polls.options.votes", "name");

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    res.status(200).json({
      messages: trip.messages,
      polls: trip.polls,
      members: trip.members,
    });
  } catch (error) {
    next(error);
  }
};

export const createPoll = async (req, res, next) => {
  try {
    const { question, options } = req.body;
    if (!question || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ message: "Poll question and at least 2 options are required" });
    }

    const trip = await Trip.findById(req.params.tripId);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    trip.polls.push({
      question,
      options: options.map((opt) => ({ text: opt, votes: [] })),
      createdBy: req.user._id,
    });

    await trip.save();
    res.status(201).json({ polls: trip.polls });
  } catch (error) {
    next(error);
  }
};

export const votePoll = async (req, res, next) => {
  try {
    const { pollId, optionId } = req.params;
    const trip = await Trip.findById(req.params.tripId);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const poll = trip.polls.id(pollId);
    if (!poll) {
      return res.status(404).json({ message: "Poll not found" });
    }

    const userId = req.user._id.toString();

    poll.options.forEach((opt) => {
      opt.votes = opt.votes.filter((v) => v.toString() !== userId);
    });

    const targetOption = poll.options.id(optionId);
    if (!targetOption) {
      return res.status(404).json({ message: "Option not found" });
    }

    targetOption.votes.push(req.user._id);
    await trip.save();

    res.status(200).json({ polls: trip.polls });
  } catch (error) {
    next(error);
  }
};