const mongoose = require("mongoose");
const { Project, User, TeamMember, Task, Note, Meeting, MeetingRequest } = require("../models");
const createCrudController = require("./createCrudController");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { getProjectRisk } = require("../services/projectRiskService");
const { generateProjectRiskInsights } = require("../services/projectRiskAIService");async function syncAssignedUsers(project, payload) {
  if (!Object.hasOwn(payload, "assignedUserIds")) return;
  const userIds = Array.isArray(payload.assignedUserIds) ? payload.assignedUserIds : [];
  await User.updateMany({ projectIds: project._id }, { $pull: { projectIds: project._id } });
  if (userIds.length) {
    await User.updateMany({ _id: { $in: userIds } }, { $addToSet: { projectIds: project._id } });
  }
}

async function cleanupProjectReferences(project) {
  await Promise.all([
    User.updateMany({ projectIds: project._id }, { $pull: { projectIds: project._id } }),
    TeamMember.updateMany({ projectIds: project._id }, { $pull: { projectIds: project._id } }),
    Task.deleteMany({ projectId: project._id }),
    Note.deleteMany({ projectId: project._id }),
    Meeting.updateMany({ projectId: project._id }, { $set: { projectId: null } }),
    MeetingRequest.updateMany({ projectId: project._id }, { $set: { projectId: null } }),
  ]);
}

const projectController = createCrudController(Project, {
  afterSave: syncAssignedUsers,
  beforeDelete: cleanupProjectReferences,
});

projectController.getRisk = asyncHandler(async (req, res) => {
  // Validate the project ID.
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new ApiError(404, "Project not found");
  }

  // Find the requested project.
  const project = await Project.findById(req.params.id);

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  // Find the logged-in user.
  const user = await User.findById(req.user.id).select("role projectIds");

  if (!user) {
    throw new ApiError(401, "User not found");
  }

  // Managers can view the risk of any project.
  if (user.role !== "Manager") {
    const isInUserProjects = user.projectIds.some(
      (projectId) => String(projectId) === String(project._id)
    );

    const isAssignedToProject = project.assignedUserIds.some(
      (userId) => String(userId) === String(req.user.id)
    );

    if (!isInUserProjects && !isAssignedToProject) {
      throw new ApiError(403, "You do not have access to this project");
    }
  }

  // Calculate the project's risk.
  const risk = await getProjectRisk(project);

  res.json(risk);
});


projectController.getAIRisk = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new ApiError(404, "Project not found");
  }

  const project = await Project.findById(req.params.id);

  if (!project) {
    throw new ApiError(404, "Project not found");
  }

  const user = await User.findById(req.user.id).select("role projectIds");

  if (!user) {
    throw new ApiError(401, "User not found");
  }

  if (user.role !== "Manager") {
    const isInUserProjects = user.projectIds.some(
      (projectId) => String(projectId) === String(project._id)
    );

    const isAssignedToProject = project.assignedUserIds.some(
      (userId) => String(userId) === String(req.user.id)
    );

    if (!isInUserProjects && !isAssignedToProject) {
      throw new ApiError(403, "You do not have access to this project");
    }
  }

  const tasks = await Task.find({
    projectId: project._id,
  }).lean();

  const risk = await getProjectRisk(project);

  const aiInsights = await generateProjectRiskInsights(
    project,
    tasks,
    risk
  );

  res.json({
    ...risk,
    aiInsights,
  });
});

module.exports = projectController;
