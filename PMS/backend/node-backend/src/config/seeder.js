const fs = require("node:fs/promises");
const path = require("node:path");
const config = require("./env");
const {
  User,
  Project,
  TeamMember,
  Task,
  Meeting,
  MeetingRequest,
  Notification,
  Note,
} = require("../models");

async function resolveSeedPath() {
  const candidates = [
    path.resolve(__dirname, "../data/seed.json"),
    path.resolve(__dirname, "../../seed.json"),
  ];

  for (const candidate of candidates) {
    try {
      await fs.access(candidate);
      return candidate;
    } catch {
      // Try next path.
    }
  }
  return null;
}

function mapId(map, oldId) {
  if (oldId === undefined || oldId === null || oldId === "") return null;
  return map.get(String(oldId)) || null;
}

function mapIdList(map, oldIds = []) {
  if (!Array.isArray(oldIds)) return [];
  return oldIds.map((id) => mapId(map, id)).filter(Boolean);
}

async function initializeDatabase() {
  if (!config.seedEnabled) return;

  const [userCount, projectCount] = await Promise.all([
    User.countDocuments(),
    Project.countDocuments(),
  ]);
  if (userCount > 0 || projectCount > 0) return;

  const seedPath = await resolveSeedPath();
  if (!seedPath) {
    console.warn("Seed file not found; starting with an empty database.");
    return;
  }

  const seed = JSON.parse(await fs.readFile(seedPath, "utf8"));
  const projectIds = new Map();
  const userIds = new Map();

  for (const item of seed.projects || []) {
    const project = await Project.create({
      projectName: item.projectName,
      members: item.members,
      description: item.description,
      startDate: item.startDate,
      deadline: item.deadline,
      status: item.status,
    });
    projectIds.set(String(item.id), project._id);
  }

  for (const item of seed.users || []) {
    const mappedProjects = mapIdList(projectIds, item.projectIds);
    const user = await User.create({
      name: item.name,
      email: item.email,
      password: item.password,
      role: item.role || "Employee",
      projectIds: mappedProjects,
    });
    userIds.set(String(item.id), user._id);

    if (mappedProjects.length) {
      await Project.updateMany(
        { _id: { $in: mappedProjects } },
        { $addToSet: { assignedUserIds: user._id } },
      );
    }
  }

  for (const item of seed.teamMembers || []) {
    await TeamMember.create({
      userId: mapId(userIds, item.userId),
      name: item.name,
      email: item.email,
      role: item.role,
      department: item.department,
      projectName: item.projectName || item.project,
      projectId: mapId(projectIds, item.projectId),
      projectIds: mapIdList(projectIds, item.projectIds),
    });
  }

  for (const item of seed.tasks || []) {
    const projectId = mapId(projectIds, item.projectId);
    if (!projectId) continue;
    await Task.create({
      taskName: item.taskName,
      description: item.description,
      assignedTo: item.assignedTo,
      assignedToUserId: mapId(userIds, item.assignedToUserId),
      projectId,
      priority: item.priority,
      deadline: item.deadline,
      status: item.status,
    });
  }

  for (const item of seed.meetings || []) {
    await Meeting.create({
      title: item.title,
      projectId: mapId(projectIds, item.projectId),
      projectName: item.projectName,
      date: item.date,
      time: item.time,
      duration: item.duration,
      agenda: item.agenda,
      link: item.link || item.meetingLink,
      organizerId: mapId(userIds, item.organizerId),
      organizerEmail: item.organizerEmail,
      organizerName: item.organizerName,
      attendeeIds: mapIdList(userIds, item.attendeeIds),
      attendeeEmails: item.attendeeEmails || [],
      status: item.status,
    });
  }

  for (const item of seed.meetingRequests || []) {
    await MeetingRequest.create({
      title: item.title,
      agenda: item.agenda,
      projectId: mapId(projectIds, item.projectId),
      projectName: item.projectName,
      requesterId: mapId(userIds, item.requesterId),
      requesterEmail: item.requesterEmail,
      requesterName: item.requesterName,
      managerId: mapId(userIds, item.managerId),
      managerEmail: item.managerEmail,
      preferredDate: item.preferredDate,
      preferredTime: item.preferredTime,
      status: item.status,
      reviewedById: mapId(userIds, item.reviewedById),
      reviewedAt: item.reviewedAt || null,
    });
  }

  for (const item of seed.notifications || []) {
    await Notification.create({
      recipientId: mapId(userIds, item.recipientId || item.userId),
      recipientEmail: item.recipientEmail,
      title: item.title,
      message: item.message,
      type: item.type,
      relatedId: item.relatedId ? String(item.relatedId) : undefined,
      read: Boolean(item.read),
    });
  }

  for (const item of seed.notes || []) {
    const projectId = mapId(projectIds, item.projectId);
    if (!projectId) continue;
    await Note.create({
      projectId,
      projectName: item.projectName,
      title: item.title,
      content: item.content,
      category: item.category,
      isPinned: Boolean(item.isPinned),
      createdBy: mapId(userIds, item.createdBy),
      createdByName: item.createdByName,
    });
  }

  return true;
}

async function clearDatabase() {
  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    TeamMember.deleteMany({}),
    Task.deleteMany({}),
    Meeting.deleteMany({}),
    MeetingRequest.deleteMany({}),
    Notification.deleteMany({}),
    Note.deleteMany({}),
  ]);
}

async function runCli() {
  const { connectDatabase, disconnectDatabase } = require("./db");
  const reset = process.argv.includes("--reset");

  await connectDatabase();
  try {
    if (reset) {
      await clearDatabase();
    }
    const seeded = await initializeDatabase();
    if (seeded) {
      console.log("Database seeded successfully.");
    } else {
      console.log("Database already contains data (use --reset to clear and re-seed).");
    }
  } finally {
    await disconnectDatabase();
  }
}

if (require.main === module) {
  runCli().catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  });
}

module.exports = { initializeDatabase, clearDatabase, resolveSeedPath };
