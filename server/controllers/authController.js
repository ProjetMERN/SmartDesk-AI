import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/userModel.js";

import { fail } from "../middlewares/errorMiddleware.js";

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: "8h"
    }
  );
};

const createSession = (user) => ({
  user: {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  },

  token: generateToken(user.id)
});

export const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.includes("@") ||
    typeof password !== "string" ||
    password.length < 8 ||
    Buffer.byteLength(password) > 72
  ) {
    fail(400, "Vérifiez les champs de connexion");
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({
    email: normalizedEmail
  });

  if (existingUser) {
    fail(409, "Email déjà utilisé");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
    role: "user"
  });

  res.status(201).json(createSession(user));
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    fail(400, "Email et mot de passe requis");
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase()
  }).select("+password");

  if (!user) {
    fail(401, "Identifiants incorrects");
  }

  const valid = await bcrypt.compare(
    password,
    user.password
  );

  if (!valid) {
    fail(401, "Identifiants incorrects");
  }

  res.status(200).json(createSession(user));
};

export const me = async (req, res) => {
  res.json({
    id: req.user.id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role
  });
};