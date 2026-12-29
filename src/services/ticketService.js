import api from "./api.js";

export const getTickets = () =>
  api.get("/tickets");

export const getTicketById = (id) =>
  api.get(`/tickets/${id}`);

export const createTicket = (data) =>
  api.post("/tickets", data);

export const updateTicket = (id, data) =>
  api.patch(`/tickets/${id}`, data);

export const deleteTicket = (id) =>
  api.delete(`/tickets/${id}`);

export const assignTicket = (id, userIds) =>
  api.patch(`/tickets/${id}/assign`, { userIds });

export const updateTicketStatus = (
  id,
  status
) => api.patch(`/tickets/${id}/status`, {
  status
});