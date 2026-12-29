const { TeamMember } = require("../models");
const createCrudController = require("./createCrudController");

function normalizeTeamMemberInput(body) {
  if (body.project && !body.projectName) {
    body.projectName = body.project;
  }
  if (body.projectId === "") body.projectId = null;
  if (body.userId === "") body.userId = null;
  return body;
}

module.exports = createCrudController(TeamMember, {
  transformInput: normalizeTeamMemberInput,
});
