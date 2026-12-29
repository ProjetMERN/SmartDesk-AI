export const fail = (status, message) => {
  throw Object.assign(new Error(message), { status });
};

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let status = err.status || 500;
  let message = err.message;

  if (err.name === "ValidationError" ||
      err.name === "CastError") {
    status = 400;
  }

  if (err.code === 11000) {
    status = 409;
    message = "Cette valeur existe déjà";
  }

  if (status === 500) {
    console.error(err);
    message = "Erreur interne du serveur";
  }

  res.status(status).json({ message });
};