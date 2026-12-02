import express from "express";
import {
  sendJoinRequest,
  getTripRequests,
  getMyRequests,
  respondToRequest,
} from "../controllers/request.controller.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/trips/:tripId/join", protect, sendJoinRequest);
router.get("/trips/:tripId/requests", protect, getTripRequests);
router.get("/requests/me", protect, getMyRequests);
router.patch("/requests/:requestId", protect, respondToRequest);

export default router;