import express from "express";
import { getLobbyData, createPoll, votePoll } from "../controllers/lobby.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { isSquadMember } from "../middlewares/squad.middleware.js";

const router = express.Router();

router.get("/trips/:tripId/lobby", protect, isSquadMember, getLobbyData);
router.post("/trips/:tripId/polls", protect, isSquadMember, createPoll);
router.post("/trips/:tripId/polls/:pollId/vote/:optionId", protect, isSquadMember, votePoll);

export default router;