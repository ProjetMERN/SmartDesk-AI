import mongoose from "mongoose";

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    phone: {
      type: String,
      default: ""
    },

    department: {
      type: String,
      default: ""
    },

    skills: [String]
  },
  {
    timestamps: true
  }
);

export default mongoose.model("Profile", profileSchema);