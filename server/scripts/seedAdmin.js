import "dotenv/config";

import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User from "../models/userModel.js";

import { connectDB } from "../config/db.js";

const email = process.env.ADMIN_EMAIL
  ?.trim()
  .toLowerCase();

const password = process.env.ADMIN_PASSWORD;

if (
  !email ||
  !password ||
  password === "CHANGE_THIS_LOCALLY" ||
  password.length < 12 ||
  Buffer.byteLength(password) > 72
) {
  throw new Error(
    "Configurez les identifiants admin dans .env"
  );
}

await connectDB();

try {
  const existing = await User.findOne({ email });

  if (existing) {
    throw new Error("Cet email est déjà utilisé");
  }

  await User.create({
    name: "Administrateur",

    email,

    password: await bcrypt.hash(password, 12),

    role: "admin"
  });

  console.log("Administrateur créé");

} finally {
  await mongoose.disconnect();
}