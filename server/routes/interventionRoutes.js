import express from "express";

import {
  protect
} from "../middlewares/authMiddleware.js";

import {
  getInterventions,
  getInterventionById,
  createIntervention,
  updateIntervention,
  deleteIntervention
} from "../controllers/interventionController.js";

const router = express.Router();

router.use(protect);

router.get("/", getInterventions);

router.get("/:id", getInterventionById);

router.post("/", createIntervention);

router.patch("/:id", updateIntervention);

router.delete("/:id", deleteIntervention);

export default router;
