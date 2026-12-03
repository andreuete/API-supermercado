function validateBody(schema) {
  return function validateRequestBody(req, res, next) {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const error = new Error("Los datos enviados no son válidos");
      error.statusCode = 400;
      error.errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message
      }));
      return next(error);
    }

    req.body = result.data;
    next();
  };
}

module.exports = { validateBody };
