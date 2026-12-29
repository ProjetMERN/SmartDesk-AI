import Intervention from "../models/interventionModel.js";

import Ticket from "../models/ticketModel.js";

import {
  fail
} from "../middlewares/errorMiddleware.js";

const populateIntervention = (query) => {

  return query
    .populate("ticket", "title status")
    .populate("technician", "name email");
};

const verifyTicketAccess = async (
  ticketId,
  user,
  write = false
) => {

  const ticket = await Ticket.findById(ticketId);

  if (!ticket) {
    fail(404, "Ticket introuvable");
  }

  if (user.role === "admin") {
    return ticket;
  }

  const assigned = ticket.assignedUsers.some(
    id => String(id) === user.id
  );

  const reporter =
    String(ticket.reporter) === user.id;

  if (!assigned && (write || !reporter)) {
    fail(403, "Accès non autorisé");
  }

  return ticket;
};

const verifyInterventionAccess = async (
  id,
  user,
  write = false
) => {

  const intervention = await Intervention.findById(id);

  if (!intervention) {
    fail(404, "Intervention introuvable");
  }

  await verifyTicketAccess(
    intervention.ticket,
    user,
    write
  );

  if (
    write &&
    user.role !== "admin" &&
    String(intervention.technician) !== user.id
  ) {
    fail(403, "Modification non autorisée");
  }

  return intervention;
};

export const getInterventions = async (req, res) => {

  const filter = req.user.role === "admin"
    ? {}
    : {
        $or: [
          { reporter: req.user.id },
          { assignedUsers: req.user.id }
        ]
      };

  const ticketIds = await Ticket.find(filter)
    .distinct("_id");

  const interventions = await populateIntervention(
    Intervention.find({
      ticket: { $in: ticketIds }
    }).sort({ createdAt: -1 })
  );

  res.json(interventions);
};

export const getInterventionById = async (req, res) => {

  const intervention = await verifyInterventionAccess(
    req.params.id,
    req.user
  );

  const result = await populateIntervention(
    Intervention.findById(intervention.id)
  );

  res.json(result);
};

export const createIntervention = async (req, res) => {

  const {
    ticket,
    description,
    duration,
    result
  } = req.body;

  if (!ticket) {
    fail(400, "Ticket requis");
  }

  await verifyTicketAccess(
    ticket,
    req.user,
    true
  );

  const intervention = await Intervention.create({

    ticket,

    technician: req.user.id,

    description,

    duration,

    result
  });

  const data = await populateIntervention(
    Intervention.findById(intervention.id)
  );

  res.status(201).json(data);
};

export const updateIntervention = async (req, res) => {

  const intervention = await verifyInterventionAccess(
    req.params.id,
    req.user,
    true
  );

  const fields = [
    "description",
    "duration",
    "result"
  ];

  for (const field of fields) {

    if (req.body[field] !== undefined) {
      intervention[field] = req.body[field];
    }
  }

  await intervention.save();

  res.json(
    await populateIntervention(
      Intervention.findById(intervention.id)
    )
  );
};

export const deleteIntervention = async (req, res) => {

  const intervention = await verifyInterventionAccess(
    req.params.id,
    req.user,
    true
  );

  await intervention.deleteOne();

  res.status(204).end();
};