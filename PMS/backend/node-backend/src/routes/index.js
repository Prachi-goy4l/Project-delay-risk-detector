const express = require("express");
const controllers = require("../controllers");
const { authenticate } = require("../middlewares/auth");
const authRoutes = require("./authRoutes");
const createUserRoutes = require("./userRoutes");
const createProjectRoutes = require("./projectRoutes");
const createTeamMemberRoutes = require("./teamMemberRoutes");
const createTaskRoutes = require("./taskRoutes");
const createMeetingRoutes = require("./meetingRoutes");
const createMeetingRequestRoutes = require("./meetingRequestRoutes");
const createNotificationRoutes = require("./notificationRoutes");
const createNoteRoutes = require("./noteRoutes");

function createApiRouter() {
  const router = express.Router();

  router.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });

  router.use("/auth", authRoutes);

  router.use(authenticate);
  router.use("/users", createUserRoutes(controllers.users));
  router.use("/projects", createProjectRoutes(controllers.projects));
  router.use("/teamMembers", createTeamMemberRoutes(controllers.teamMembers));
  router.use("/tasks", createTaskRoutes(controllers.tasks));
  router.use("/meetings", createMeetingRoutes(controllers.meetings));
  router.use("/meetingRequests", createMeetingRequestRoutes(controllers.meetingRequests));
  router.use("/notifications", createNotificationRoutes(controllers.notifications));
  router.use("/notes", createNoteRoutes(controllers.notes));

  return router;
}

module.exports = { createApiRouter };
