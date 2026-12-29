const { Project, User, TeamMember, Task, Note, Meeting, MeetingRequest } = require("../models");
const createCrudController = require("./createCrudController");

async function syncAssignedUsers(project, payload) {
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

module.exports = createCrudController(Project, {
  afterSave: syncAssignedUsers,
  beforeDelete: cleanupProjectReferences,
});
