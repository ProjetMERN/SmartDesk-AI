import api from "./api.js";

export const classifyIncident = (
  title,
  description
) => {

  return api.post("/ai/classify", {
    title,
    description,
    consent: true
  });
};