import express from "express";

import {
  protect
} from "../middlewares/authMiddleware.js";

import {
  aiRateLimit
} from "../middlewares/aiRateLimit.js";

import {
  classifyIncident
} from "../controllers/aiController.js";

const router = express.Router();

router.post(
  "/classify",
  protect,
  aiRateLimit,
  classifyIncident
);

export default router;