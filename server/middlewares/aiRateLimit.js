import { rateLimit } from "express-rate-limit";

export const aiRateLimit = rateLimit({

  windowMs: 60 * 1000,

  limit: 5,

  keyGenerator: (req) => req.user.id,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    message: "Trop de requêtes IA. Réessayez dans une minute."
  }
});