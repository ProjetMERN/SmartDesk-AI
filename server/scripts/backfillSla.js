import "dotenv/config";

import mongoose from "mongoose";

import Ticket from "../models/ticketModel.js";

import {
  connectDB
} from "../config/db.js";

import {
  calculateDueDate
} from "../services/slaService.js";

await connectDB();

try {

  const tickets = await Ticket.find({
    dueDate: null
  });

  for (const ticket of tickets) {

    ticket.dueDate = calculateDueDate(
      ticket.priority,
      ticket.createdAt
    );

    await ticket.save();
  }

  console.log(
    `${tickets.length} tickets actualisés`
  );

} finally {

  await mongoose.disconnect();
}