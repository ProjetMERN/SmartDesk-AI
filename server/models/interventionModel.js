import mongoose from "mongoose";

const interventionSchema = new mongoose.Schema(
  {
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: true
    },

    technician: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    description: {
      type: String,
      required: true
    },

    duration: {
      type: Number,
      required: true,
      min: 1
    },

    result: {
      type: String,
      enum: [
        "pending",
        "resolved",
        "failed"
      ],
      default: "pending"
    }
  },

  {
    timestamps: true
  }
);

export default mongoose.model(
  "Intervention",
  interventionSchema
);