// Formato de error uniforme — ver API.md §1 y §11.
import { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  const status = err.status ?? 500;
  res.status(status).json({
    error: {
      code: err.code ?? "INTERNAL_ERROR",
      message: status === 500 ? "Ha ocurrido un error inesperado." : err.message,
    },
  });
};
