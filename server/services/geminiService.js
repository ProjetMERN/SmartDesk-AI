import { GoogleGenAI } from "@google/genai";

import {
  fail
} from "../middlewares/errorMiddleware.js";

export const generateJSON = async (prompt, schema) => {

  if (!process.env.GEMINI_API_KEY) {
    fail(503, "Service Gemini non configuré");
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
  });

  try {

    const interaction = await ai.interactions.create({

      model:
        process.env.GEMINI_MODEL ||
        "gemini-3.5-flash-lite",

      input: prompt,

      response_format: {
        type: "text",
        mime_type: "application/json",
        schema
      }

    });

    return JSON.parse(interaction.output_text);

  } catch (error) {

    console.error(
      "Erreur Gemini :",
      error.status || error.name
    );

    fail(
      502,
      "Le service IA est temporairement indisponible"
    );
  }
};