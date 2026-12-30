import User from "../models/userModel.js";
import Profile from "../models/profileModel.js";
import Ticket from "../models/ticketModel.js";
import Intervention from "../models/interventionModel.js";

import {
  fail
} from "../middlewares/errorMiddleware.js";

export const getUsers = async (req, res) => {
  const users = await User.find()
    .select("name email role")
    .sort({ name: 1 });

  res.json(users);
};

export const updateUser = async (req, res) => {
  const { name, role } = req.body;

  if (
    req.params.id === req.user.id &&
    role &&
    role !== "admin"
  ) {
    fail(400, "Vous ne pouvez pas retirer votre rôle admin");
  }

  const update = {};

  if (name !== undefined) update.name = name;
  if (role !== undefined) update.role = role;

  const user = await User.findByIdAndUpdate(
    req.params.id,
    update,
    {
      new: true,
      runValidators: true
    }
  );

  if (!user) {
    fail(404, "Utilisateur introuvable");
  }

  res.json(user);
};

export const deleteUser = async (req, res) => {
  const id = req.params.id;

  if (id === req.user.id) {
    fail(400, "Impossible de supprimer votre propre compte");
  }

  const linkedTicket = await Ticket.exists({
    $or: [
      { reporter: id },
      { assignedUsers: id }
    ]
  });

  const linkedIntervention = await Intervention.exists({
    technician: id
  });

  if (linkedTicket || linkedIntervention) {
    fail(409, "Utilisateur lié à des activités");
  }

  const user = await User.findByIdAndDelete(id);

  if (!user) {
    fail(404, "Utilisateur introuvable");
  }

  await Profile.deleteOne({ user: id });

  res.status(204).end();
};