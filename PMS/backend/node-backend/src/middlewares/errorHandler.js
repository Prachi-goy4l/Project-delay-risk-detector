const ApiError = require("../utils/ApiError");

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof ApiError) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error?.name === "ValidationError") {
    const firstMessage = Object.values(error.errors || {})[0]?.message || "Validation failed";
    return res.status(400).json({ error: firstMessage });
  }
  if (error?.name === "CastError") {
    return res.status(400).json({ error: `Invalid value for '${error.path}'` });
  }
  if (error?.code === 11000) {
    return res.status(409).json({
      error: "The data conflicts with an existing record (for example a duplicate email).",
    });
  }
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ error: "Request body is not valid JSON" });
  }

  console.error(error);
  return res.status(500).json({ error: "Internal server error" });
}

module.exports = errorHandler;
