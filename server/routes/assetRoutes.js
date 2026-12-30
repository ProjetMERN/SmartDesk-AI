import express from "express";

import {
  protect,
  adminOnly
} from "../middlewares/authMiddleware.js";

import {
  getAssets,
  getAssetById,
  createAsset,
  updateAsset,
  deleteAsset
} from "../controllers/assetController.js";

const router = express.Router();

router.use(protect);

router.get("/", getAssets);

router.get("/:id", getAssetById);

router.post(
  "/",
  adminOnly,
  createAsset
);

router.patch(
  "/:id",
  adminOnly,
  updateAsset
);

router.delete(
  "/:id",
  adminOnly,
  deleteAsset
);

export default router;
