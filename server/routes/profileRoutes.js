import express from "express";

import {
  protect
} from "../middlewares/authMiddleware.js";

import {
  getProfile,
  saveProfile,
  deleteProfile
} from "../controllers/profileController.js";

const router = express.Router();

router.use(protect);

router.get("/me", getProfile);
router.put("/me", saveProfile);
router.delete("/me", deleteProfile);

export default router;