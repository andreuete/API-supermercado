function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
}

function errorHandler(error, req, res, next) {
  console.error(error.message);

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : "Error interno del servidor",
    ...(error.errors ? { errors: error.errors } : {})
  });
}

module.exports = { notFound, errorHandler };
