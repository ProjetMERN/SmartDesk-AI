import api from "./api.js";

export const getInterventions = () =>
  api.get("/interventions");

export const getInterventionById = (id) =>
  api.get(`/interventions/${id}`);

export const createIntervention = (data) =>
  api.post("/interventions", data);

export const updateIntervention = (id, data) =>
  api.patch(`/interventions/${id}`, data);

export const deleteIntervention = (id) =>
  api.delete(`/interventions/${id}`);
export const summarizeIntervention = (id) =>
  api.post(`/interventions/${id}/summary`, {
    consent: true
  });