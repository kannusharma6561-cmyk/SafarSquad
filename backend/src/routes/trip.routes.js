import express from "express";
import {
  createTrip,
  getTrips,
  getTripById,
  updateTrip,
  deleteTrip,
} from "../controllers/trip.controller.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", getTrips);
router.get("/:id", getTripById);
router.post("/", protect, createTrip);
router.put("/:id", protect, updateTrip);
router.delete("/:id", protect, deleteTrip);

export default router;