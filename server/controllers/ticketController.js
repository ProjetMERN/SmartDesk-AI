import Ticket from "../models/ticketModel.js";
import Asset from "../models/assetModel.js";
import User from "../models/userModel.js";
import Intervention from "../models/interventionModel.js";

import { fail } from "../middlewares/errorMiddleware.js";

const populateTicket = (query) => {
  return query
    .populate("asset", "name category status")
    .populate("reporter", "name email")
    .populate("assignedUsers", "name email");
};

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

  res.status(200).json(tickets);
};

export const getTicketById = async (req, res) => {

  await getAccessibleTicket(
    req.params.id,
    req.user
  );

  const ticket = await populateTicket(
    Ticket.findById(req.params.id)
  );

  res.json(ticket);
};

export const createTicket = async (req, res) => {

  const {
    title,
    description,
    category,
    priority,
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
    reporter: req.user.id
  });

  const result = await populateTicket(
    Ticket.findById(ticket.id)
  );

  res.status(201).json(result);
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

  if (req.body.status !== undefined) {

    if (req.user.role !== "admin") {
      fail(403, "Seul un admin peut changer le statut");
    }

    ticket.status = req.body.status;
  }

  if (req.body.asset !== undefined) {

    if (!await Asset.exists({ _id: req.body.asset })) {
      fail(400, "Équipement introuvable");
    }

    ticket.asset = req.body.asset;
  }

  await ticket.save();

  res.json(
    await populateTicket(
      Ticket.findById(ticket.id)
    )
  );
};

export const assignTicket = async (req, res) => {

  const ticket = await Ticket.findById(req.params.id);

  if (!ticket) {
    fail(404, "Ticket introuvable");
  }

  const { userIds } = req.body;

  if (
    !Array.isArray(userIds) ||
    userIds.some(id => typeof id !== "string")
  ) {
    fail(400, "userIds doit être un tableau d'identifiants");
  }

  const ids = [...new Set(userIds)];

  const numberOfUsers = await User.countDocuments({
    _id: { $in: ids }
  });

  if (numberOfUsers !== ids.length) {
    fail(400, "Un utilisateur est introuvable");
  }

  ticket.assignedUsers = ids;

  if (ticket.status === "open" && ids.length > 0) {
    ticket.status = "assigned";
  }

  await ticket.save();

  res.json(
    await populateTicket(
      Ticket.findById(ticket.id)
    )
  );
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

  const linked = await Intervention.exists({
    ticket: ticket.id
  });

  if (linked) {
    fail(409, "Ticket lié à des interventions");
  }

  await ticket.deleteOne();

  res.status(204).end();
};