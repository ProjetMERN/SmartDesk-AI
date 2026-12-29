import express from "express";

import {

  protect

} from "../middlewares/authMiddleware.js";

import {

  aiRateLimit

} from "../middlewares/aiRateLimit.js";

import {

  getInterventions,

  getInterventionById,

  createIntervention,

  updateIntervention,

  deleteIntervention,

  summarizeIntervention

} from "../controllers/interventionController.js";

const router = express.Router();

router.use(protect);

router.get("/", getInterventions);

router.get("/:id", getInterventionById);

router.post("/", createIntervention);

router.patch("/:id", updateIntervention);

router.delete("/:id", deleteIntervention);

router.post(
  "/:id/summary",
  aiRateLimit,
  summarizeIntervention
);

export default router;