const { Meeting } = require("../models");
const createCrudController = require("./createCrudController");

function normalizeMeetingInput(body) {
  if (body.meetingLink && !body.link) {
    body.link = body.meetingLink;
  }
  if (body.projectId === "") body.projectId = null;
  return body;
}

module.exports = createCrudController(Meeting, {
  transformInput: normalizeMeetingInput,
});
