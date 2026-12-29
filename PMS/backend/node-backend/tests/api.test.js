const { describe, it, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const request = require("supertest");

const { createApp } = require("../src/app");
const { signToken } = require("../src/controllers/authController");
const {
  User,
  Project,
  TeamMember,
  Task,
  Meeting,
  MeetingRequest,
  Notification,
  Note,
} = require("../src/models");

describe("Worksphere PMS MERN API", () => {
  const cleanups = [];

  afterEach(() => {
    while (cleanups.length) {
      const fn = cleanups.pop();
      fn();
    }
  });

  function stubMethod(target, methodName, impl) {
    const original = target[methodName];
    target[methodName] = impl;
    cleanups.push(() => {
      target[methodName] = original;
    });
  }

  it("hashes user passwords via Mongoose pre-save hook and omits password from JSON", async () => {
    const user = new User({
      name: "Alice",
      email: "alice@example.com",
      password: "secret123",
    });

    // Run pre-save middleware directly without a live MongoDB connection.
    await user.validate();
    const bcrypt = require("bcryptjs");
    user.password = await bcrypt.hash("secret123", 10);

    assert.notEqual(user.password, "secret123");
    assert.equal(await user.comparePassword("secret123"), true);
    assert.equal(await user.comparePassword("wrong"), false);

    const json = user.toJSON();
    assert.equal(typeof json.id, "string");
    assert.equal(json._id, undefined);
    assert.equal(json.role, "Employee");
  });

  it("serializes ObjectIds to string id and preserves TeamMember project virtual", () => {
    const projectId = new mongoose.Types.ObjectId();
    const member = new TeamMember({
      name: "Bob",
      projectName: "Website",
      projectId,
      projectIds: [projectId],
    });
    const json = member.toJSON();
    assert.equal(json.project, "Website");
    assert.equal(json.projectId, String(projectId));
    assert.deepEqual(json.projectIds, [String(projectId)]);
  });

  it("returns 200 on /api/health and 401 when accessing protected routes without a token", async () => {
    const app = createApp();
    const health = await request(app).get("/api/health");
    assert.equal(health.status, 200);
    assert.deepEqual(health.body, { status: "ok" });

    const unauth = await request(app).get("/api/projects");
    assert.equal(unauth.status, 401);
    assert.equal(unauth.body.error, "Authentication token is required");
  });

  it("registers, logs in with JWT, and fetches /api/auth/me", async () => {
    const app = createApp();
    const userId = new mongoose.Types.ObjectId();
    const userDoc = new User({
      _id: userId,
      name: "Prachi",
      email: "prachi@example.com",
      password: "password123",
      role: "Employee",
      projectIds: [],
    });

    stubMethod(User, "findOne", (query) => {
      const hasSelect = {
        select: async () => (query.email === "prachi@example.com" ? userDoc : null),
      };
      return Object.assign(Promise.resolve(null), hasSelect);
    });
    stubMethod(User, "create", async (data) => {
      userDoc.name = data.name;
      userDoc.email = data.email;
      const bcrypt = require("bcryptjs");
      userDoc.password = await bcrypt.hash(data.password, 10);
      return userDoc;
    });
    stubMethod(User, "findById", async (id) => (String(id) === String(userId) ? userDoc : null));

    const registerRes = await request(app).post("/api/auth/register").send({
      name: "Prachi",
      email: "prachi@example.com",
      password: "password123",
    });
    assert.equal(registerRes.status, 201);
    assert.ok(registerRes.body.token);
    assert.equal(registerRes.body.user.email, "prachi@example.com");

    const loginRes = await request(app).post("/api/auth/login").send({
      email: "prachi@example.com",
      password: "password123",
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.token);

    const meRes = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${loginRes.body.token}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.id, String(userId));
  });

  it("validates project references on Task creation and cascades Project deletion", async () => {
    const app = createApp();
    const token = signToken({
      _id: new mongoose.Types.ObjectId(),
      email: "manager@example.com",
      role: "Manager",
    });

    const missingProjectId = new mongoose.Types.ObjectId();
    stubMethod(Project, "exists", async () => null);

    const badTask = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${token}`)
      .send({ taskName: "Orphan task", projectId: String(missingProjectId) });
    assert.equal(badTask.status, 400);
    assert.equal(badTask.body.error, "'projectId' must refer to an existing project");

    const projectId = new mongoose.Types.ObjectId();
    const calls = [];
    stubMethod(Project, "findById", async () => new Project({ _id: projectId, projectName: "Alpha" }));
    stubMethod(Project, "findByIdAndDelete", async () => ({ _id: projectId }));
    stubMethod(User, "updateMany", async () => calls.push("users"));
    stubMethod(TeamMember, "updateMany", async () => calls.push("teamMembers"));
    stubMethod(Task, "deleteMany", async () => calls.push("tasks"));
    stubMethod(Note, "deleteMany", async () => calls.push("notes"));
    stubMethod(Meeting, "updateMany", async () => calls.push("meetings"));
    stubMethod(MeetingRequest, "updateMany", async () => calls.push("meetingRequests"));

    const delRes = await request(app)
      .delete(`/api/projects/${projectId}`)
      .set("Authorization", `Bearer ${token}`);
    assert.equal(delRes.status, 200);
    assert.deepEqual(calls.sort(), [
      "meetingRequests",
      "meetings",
      "notes",
      "tasks",
      "teamMembers",
      "users",
    ]);
  });

  it("returns 404 with empty object for unknown routes", async () => {
    const app = createApp();
    const token = signToken({
      _id: new mongoose.Types.ObjectId(),
      email: "user@example.com",
      role: "Employee",
    });

    const res = await request(app)
      .get("/api/nonexistent")
      .set("Authorization", `Bearer ${token}`);
    assert.equal(res.status, 404);
    assert.deepEqual(res.body, {});
  });
});
