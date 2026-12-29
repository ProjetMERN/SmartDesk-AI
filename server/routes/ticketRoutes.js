import express from "express";

import {
  protect,
  adminOnly
} from "../middlewares/authMiddleware.js";

import {
  getTickets,
  getTicketById,
  createTicket,
  updateTicket,
  deleteTicket,
  assignTicket
} from "../controllers/ticketController.js";

const router = express.Router();

router.use(protect);

router.get("/", getTickets);

router.get("/:id", getTicketById);

router.post("/", createTicket);

router.patch("/:id", updateTicket);

router.patch(
  "/:id/assign",
  adminOnly,
  assignTicket
);

router.delete("/:id", deleteTicket);

export default router;