const express = require("express");
const createResourceRouter = require("./createResourceRouter");

module.exports = (controller) => {
  const router = createResourceRouter(controller);

  router.get("/:id/risk/ai", controller.getAIRisk);
  router.get("/:id/risk", controller.getRisk);

  return router;
};