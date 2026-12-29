const { MeetingRequest } = require("../models");
const createCrudController = require("./createCrudController");

function normalizeMeetingRequestInput(body) {
  if (body.projectId === "") body.projectId = null;
  if (typeof body.status === "string") {
    body.status = body.status.toLowerCase();
  }
  return body;
}

module.exports = createCrudController(MeetingRequest, {
  transformInput: normalizeMeetingRequestInput,
});
