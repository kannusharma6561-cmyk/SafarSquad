import Trip from "../models/Trip.model.js";

export const createTrip = async (req, res, next) => {
  try {
    const {
      title,
      destination,
      startDate,
      endDate,
      budgetPerPerson,
      maxSquadSize,
      vibeTag,
      description,
    } = req.body;

    if (!title || !destination || !startDate || !endDate || !budgetPerPerson || !maxSquadSize || !description) {
      return res.status(400).json({ message: "All required trip fields must be provided" });
    }

    const trip = await Trip.create({
      title,
      destination,
      startDate,
      endDate,
      budgetPerPerson,
      maxSquadSize,
      vibeTag: vibeTag || "Backpacking",
      description,
      host: req.user._id,
      members: [req.user._id],
      status: "open",
    });

    res.status(201).json({ trip });
  } catch (error) {
    next(error);
  }
};

export const getTrips = async (req, res, next) => {
  try {
    const { destination, vibeTag, maxBudget, status } = req.query;
    const filter = {};

    if (destination) {
      filter.destination = { $regex: destination, $options: "i" };
    }
    if (vibeTag) {
      filter.vibeTag = vibeTag;
    }
    if (status) {
      filter.status = status;
    }
    if (maxBudget) {
      filter.budgetPerPerson = { $lte: Number(maxBudget) };
    }

    const trips = await Trip.find(filter)
      .populate("host", "name city avatar travelVibes")
      .populate("members", "name avatar")
      .sort({ createdAt: -1 });

    res.status(200).json({ trips });
  } catch (error) {
    next(error);
  }
};

export const getTripById = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate("host", "name bio city avatar travelVibes")
      .populate("members", "name bio city avatar");

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    res.status(200).json({ trip });
  } catch (error) {
    next(error);
  }
};

export const updateTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    if (trip.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the trip host can update this trip" });
    }

    const allowedFields = [
      "title",
      "destination",
      "startDate",
      "endDate",
      "budgetPerPerson",
      "maxSquadSize",
      "vibeTag",
      "description",
      "status",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        trip[field] = req.body[field];
      }
    });

    if (trip.members.length >= trip.maxSquadSize && trip.status === "open") {
      trip.status = "full";
    }

    await trip.save();
    res.status(200).json({ trip });
  } catch (error) {
    next(error);
  }
};

export const deleteTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    if (trip.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Only the trip host can delete this trip" });
    }

    await trip.deleteOne();
    res.status(200).json({ message: "Trip deleted successfully" });
  } catch (error) {
    next(error);
  }
};