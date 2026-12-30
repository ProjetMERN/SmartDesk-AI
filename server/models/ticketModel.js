import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    category: {
      type: String,
      enum: [
        "network",
        "hardware",
        "software",
        "access",
        "other"
      ],
      default: "other"
    },

    priority: {
      type: String,
      enum: ["low", "normal", "high", "critical"],
      default: "normal"
    },

    status: {
      type: String,
      enum: [
        "open",
        "assigned",
        "in_progress",
        "resolved",
        "closed"
      ],
      default: "open"
    },

    asset: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Asset",
      required: true
    },

    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    assignedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],

    dueDate: {
    type: Date,
    index: true
  },

    resolvedAt: {
    type: Date,
    default: null
  }
  },

  {
    timestamps: true
  }
);
ticketSchema.index({
  status: 1,
  dueDate: 1
});

export default mongoose.model("Ticket", ticketSchema);