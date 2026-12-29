const authController = require("./authController");
const userController = require("./userController");
const projectController = require("./projectController");
const teamMemberController = require("./teamMemberController");
const taskController = require("./taskController");
const meetingController = require("./meetingController");
const meetingRequestController = require("./meetingRequestController");
const notificationController = require("./notificationController");
const noteController = require("./noteController");

module.exports = {
  auth: authController,
  users: userController,
  projects: projectController,
  teamMembers: teamMemberController,
  tasks: taskController,
  meetings: meetingController,
  meetingRequests: meetingRequestController,
  notifications: notificationController,
  notes: noteController,
};
