import "dotenv/config";

import express from "express";
import cors from "cors";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import { connectDB } from "./config/db.js";

import "./models/userModel.js";
import "./models/profileModel.js";
import "./models/ticketModel.js";
import "./models/assetModel.js";
import "./models/interventionModel.js";

import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import ticketRoutes from "./routes/ticketRoutes.js";
import assetRoutes from "./routes/assetRoutes.js";
import interventionRoutes from "./routes/interventionRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import {
  errorHandler
} from "./middlewares/errorMiddleware.js";

const app = express();

if (
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.length < 32 ||
  process.env.JWT_SECRET.startsWith("REPLACE_")
) {
  throw new Error("JWT_SECRET invalide");
}

const allowedOrigins = (

  process.env.CLIENT_ORIGIN ||
  "http://localhost:5173"

).split(",").map(origin => origin.trim());

app.use(cors({

  origin: allowedOrigins

}));

app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    application: "SmartDesk AI"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/assets", assetRoutes);
app.use("/api/interventions", interventionRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/ai", aiRoutes);

app.use((req, res) => {
  res.status(404).json({
    message: "Route introuvable"
  });
});

app.use(errorHandler);

await connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {

  console.log(
    `Serveur démarré sur le port ${PORT}`
  );

});