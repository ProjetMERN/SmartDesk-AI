import Profile from "../models/profileModel.js";

export const getProfile = async (req, res) => {
  const profile = await Profile.findOne({
    user: req.user.id
  }).populate("user", "name email role");

  res.json(profile);
};

export const saveProfile = async (req, res) => {
  const {
    phone = "",
    department = "",
    skills = []
  } = req.body;

  if (
    typeof phone !== "string" ||
    typeof department !== "string" ||
    !Array.isArray(skills) ||
    skills.some(skill => typeof skill !== "string")
  ) {
    return res.status(400).json({
      message: "Profil invalide"
    });
  }

  const profile = await Profile.findOneAndUpdate(
    { user: req.user.id },

    {
      $set: {
        phone,
        department,
        skills
      }
    },

    {
      new: true,
      upsert: true,
      runValidators: true
    }
  );

  res.json(profile);
};

export const deleteProfile = async (req, res) => {
  await Profile.deleteOne({
    user: req.user.id
  });

  res.status(204).end();
};