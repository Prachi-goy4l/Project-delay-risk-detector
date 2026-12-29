const mongoose = require("mongoose");
const { Note, Project } = require("../models");
const ApiError = require("../utils/ApiError");
const createCrudController = require("./createCrudController");

async function validateProjectReference(payload) {
  if (!payload.projectId) return;
  if (!mongoose.isValidObjectId(payload.projectId) || !(await Project.exists({ _id: payload.projectId }))) {
    throw new ApiError(400, "'projectId' must refer to an existing project");
  }
}

module.exports = createCrudController(Note, {
  beforeCreate: validateProjectReference,
  beforeUpdate: validateProjectReference,
});
