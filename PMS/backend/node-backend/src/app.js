const express = require("express");
const corsMiddleware = require("./middlewares/cors");
const notFoundHandler = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");
const { createApiRouter } = require("./routes");

function createApp() {
  const app = express();
  const apiRouter = createApiRouter();

  app.use(corsMiddleware);
  app.use(express.json({ limit: "2mb" }));

  app.use("/api", apiRouter);
  app.use(apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
