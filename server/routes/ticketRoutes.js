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
  updateTicketStatus,
  assignTicket,
  deleteTicket
} from "../controllers/ticketController.js";

const router = express.Router();

router.use(protect);

router.get("/", getTickets);

router.post("/", createTicket);

router.get("/:id", getTicketById);

router.patch("/:id", updateTicket);

router.patch(
  "/:id/assign",
  adminOnly,
  assignTicket
);

router.patch(
  "/:id/status",
  updateTicketStatus
);

router.delete("/:id", deleteTicket);

export default router;