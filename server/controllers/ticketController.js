import Ticket from "../models/ticketModel.js";

import Asset from "../models/assetModel.js";

import User from "../models/userModel.js";

import Intervention from "../models/interventionModel.js";

import {
  fail
} from "../middlewares/errorMiddleware.js";

import {
  calculateDueDate,
  getSlaState
} from "../services/slaService.js";

import {
  canTransition
} from "../services/workflowService.js";

const populateTicket = (query) => {

  return query
    .populate("asset", "name category status")
    .populate("reporter", "name email")
    .populate("assignedUsers", "name email");
};

const serialize = (ticket) => ({
  ...ticket.toObject(),
  slaState: getSlaState(ticket)
});

const isFinished = (ticket) =>
  ["resolved", "closed"].includes(ticket.status);

const getAccessibleTicket = async (id, user) => {

  const ticket = await Ticket.findById(id);

  if (!ticket) {
    fail(404, "Ticket introuvable");
  }

  const authorized =
    user.role === "admin" ||
    String(ticket.reporter) === user.id ||
    ticket.assignedUsers.some(
      id => String(id) === user.id
    );

  if (!authorized) {
    fail(403, "Accès refusé");
  }

  return ticket;
};

export const getTickets = async (req, res) => {

  const filter = req.user.role === "admin"
    ? {}
    : {
        $or: [
          { reporter: req.user.id },
          { assignedUsers: req.user.id }
        ]
      };

  const tickets = await populateTicket(
    Ticket.find(filter).sort({ createdAt: -1 })
  );

  res.json(tickets.map(serialize));
};

export const getTicketById = async (req, res) => {

  await getAccessibleTicket(
    req.params.id,
    req.user
  );

  const ticket = await populateTicket(
    Ticket.findById(req.params.id)
  );

  res.json(serialize(ticket));
};

export const createTicket = async (req, res) => {

  const {
    title,
    description,
    category = "other",
    priority = "normal",
    asset
  } = req.body;

  if (!asset || !await Asset.exists({ _id: asset })) {
    fail(400, "Équipement introuvable");
  }

  const ticket = await Ticket.create({

    title,

    description,

    category,

    priority,

    asset,

    reporter: req.user.id,

    dueDate: calculateDueDate(priority)
  });

  const result = await populateTicket(
    Ticket.findById(ticket.id)
  );

  res.status(201).json(serialize(result));
};

export const updateTicket = async (req, res) => {

  const ticket = await getAccessibleTicket(
    req.params.id,
    req.user
  );

  if (
    req.user.role !== "admin" &&
    String(ticket.reporter) !== req.user.id
  ) {
    fail(403, "Modification non autorisée");
  }

  if (isFinished(ticket)) {
    fail(409, "Ticket déjà terminé");
  }

  if (req.body.status !== undefined) {
    fail(400, "Utilisez la route de transition du statut");
  }

  const fields = [
    "title",
    "description",
    "category",
    "priority"
  ];

  for (const field of fields) {

    if (req.body[field] !== undefined) {
      ticket[field] = req.body[field];
    }
  }

  if (
    req.body.priority !== undefined ||
    !ticket.dueDate
  ) {

    ticket.dueDate = calculateDueDate(
      ticket.priority,
      ticket.createdAt
    );
  }

  if (req.body.asset !== undefined) {

    if (!await Asset.exists({ _id: req.body.asset })) {
      fail(400, "Équipement introuvable");
    }

    ticket.asset = req.body.asset;
  }

  await ticket.save();

  const updated = await populateTicket(
    Ticket.findById(ticket.id)
  );

  res.json(serialize(updated));
};

export const assignTicket = async (req, res) => {

  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    fail(404, "Ticket introuvable");
  }

  if (isFinished(ticket)) {
    fail(409, "Ticket déjà terminé");
  }

  const { userIds } = req.body;

  if (
    !Array.isArray(userIds) ||
    userIds.some(id => typeof id !== "string")
  ) {
    fail(400, "Liste d'utilisateurs invalide");
  }

  const ids = [...new Set(userIds)];

  if (
    ticket.status === "in_progress" &&
    ids.length === 0
  ) {
    fail(
      409,
      "Un ticket en cours doit garder au moins un technicien"
    );
  }

  const count = await User.countDocuments({
    _id: { $in: ids }
  });

  if (count !== ids.length) {
    fail(400, "Utilisateur introuvable");
  }

  ticket.assignedUsers = ids;

  if (ticket.status === "open" && ids.length > 0) {
    ticket.status = "assigned";
  }

  if (ticket.status === "assigned" && ids.length === 0) {
    ticket.status = "open";
  }

  await ticket.save();

  const updated = await populateTicket(
    Ticket.findById(ticket.id)
  );

  res.json(serialize(updated));
};

export const updateTicketStatus = async (req, res) => {

  const ticket = await getAccessibleTicket(
    req.params.id,
    req.user
  );

  const { status } = req.body;

  const isAdmin = req.user.role === "admin";

  const isAssigned = ticket.assignedUsers.some(
    id => String(id) === req.user.id
  );

  if (!isAdmin && !isAssigned) {
    fail(403, "Technicien affecté ou admin requis");
  }

  const allowed = canTransition({

    currentStatus: ticket.status,

    nextStatus: status,

    isAdmin,

    isAssigned
  });

  if (!allowed) {
    fail(409, "Transition de statut interdite");
  }

  ticket.status = status;

  if (status === "resolved") {
    ticket.resolvedAt = new Date();
  }

  await ticket.save();

  const updated = await populateTicket(
    Ticket.findById(ticket.id)
  );

  res.json(serialize(updated));
};

export const deleteTicket = async (req, res) => {

  const ticket = await getAccessibleTicket(
    req.params.id,
    req.user
  );

  if (
    req.user.role !== "admin" &&
    String(ticket.reporter) !== req.user.id
  ) {
    fail(403, "Suppression non autorisée");
  }

  if (await Intervention.exists({
    ticket: ticket.id
  })) {

    fail(409, "Ticket lié à des interventions");
  }

  await ticket.deleteOne();

  res.status(204).end();
};