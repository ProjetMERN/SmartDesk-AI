import Asset from "../models/assetModel.js";

import Ticket from "../models/ticketModel.js";

import {
  fail
} from "../middlewares/errorMiddleware.js";

const allowedFields = [
  "name",
  "serialNumber",
  "category",
  "location",
  "status"
];

const selectFields = (body) => {

  const result = {};

  for (const field of allowedFields) {

    if (body[field] !== undefined) {
      result[field] = body[field];
    }
  }

  return result;
};

export const getAssets = async (req, res) => {

  const assets = await Asset.find()
    .sort({ createdAt: -1 });

  res.status(200).json(assets);
};

export const getAssetById = async (req, res) => {

  const asset = await Asset.findById(req.params.id);

  if (!asset) {
    fail(404, "Équipement introuvable");
  }

  res.json(asset);
};

export const createAsset = async (req, res) => {

  const data = selectFields(req.body);

  const asset = await Asset.create(data);

  res.status(201).json(asset);
};

export const updateAsset = async (req, res) => {

  const data = selectFields(req.body);

  const asset = await Asset.findByIdAndUpdate(
    req.params.id,
    data,
    {
      new: true,
      runValidators: true
    }
  );

  if (!asset) {
    fail(404, "Équipement introuvable");
  }

  res.json(asset);
};

export const deleteAsset = async (req, res) => {

  const exists = await Ticket.exists({
    asset: req.params.id
  });

  if (exists) {
    fail(409, "Cet équipement est lié à des tickets");
  }

  const asset = await Asset.findByIdAndDelete(
    req.params.id
  );

  if (!asset) {
    fail(404, "Équipement introuvable");
  }

  res.status(204).end();
};