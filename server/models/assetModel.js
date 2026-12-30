import mongoose from "mongoose";

const assetSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    serialNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    category: {
      type: String,
      required: true
    },

    location: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: [
        "operational",
        "maintenance",
        "out_of_service"
      ],
      default: "operational"
    }
  },

  {
    timestamps: true
  }
);

export default mongoose.model("Asset", assetSchema);