import jwt from "jsonwebtoken";

import User from "../models/userModel.js";

import { fail } from "./errorMiddleware.js";

export const protect = async (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    fail(401, "Token manquant");
  }

  const token = authorization.split(" ")[1];

  let decoded;

  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] }
    );
  } catch {
    fail(401, "Token invalide ou expiré");
  }

  req.user = await User.findById(decoded.id);

  if (!req.user) {
    fail(401, "Utilisateur introuvable");
  }

  next();
};

export const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    fail(403, "Accès réservé aux administrateurs");
  }

  next();
};