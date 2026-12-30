import express from "express";

import {
  protect,
  adminOnly
} from "../middlewares/authMiddleware.js";

import {
  getUsers,
  updateUser,
  deleteUser
} from "../controllers/userController.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/", getUsers);
router.patch("/:id", updateUser);
router.delete("/:id", deleteUser);

export default router;