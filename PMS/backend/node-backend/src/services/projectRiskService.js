
const { Task } = require("../models");

const UNFINISHED_STATUSES = [
  "Pending",
  "To Do",
  "In Progress",
];

function normalizeStatus(status) {
  return String(status || "").trim().toLowerCase();
}

function isCompleted(task) {
  return normalizeStatus(task.status) === "completed";
}

function parseDate(value) {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function calculateProjectRisk(project, tasks, today = new Date()) {
  const unfinishedTasks = tasks.filter(
    (task) => !isCompleted(task)
  );

  const overdueTasks = unfinishedTasks.filter((task) => {
    const deadline = parseDate(task.deadline);

    return deadline && deadline < today;
  });

  const highPriorityTasks = unfinishedTasks.filter(
    (task) =>
      String(task.priority || "").trim().toLowerCase() === "high"
  );

  const projectDeadline = parseDate(project.deadline);
  const projectStart = parseDate(project.startDate);

  let score = 0;
  const factors = [];
  const recommendations = [];

  // 1. Overdue tasks: 15 points each, maximum 45.
  if (overdueTasks.length > 0) {
    const points = Math.min(overdueTasks.length * 15, 45);
    score += points;

    factors.push(
      `${overdueTasks.length} unfinished task(s) are overdue.`
    );

    recommendations.push(
      "Review overdue tasks and revise their deadlines."
    );
  }

  // 2. Project deadline approaching.
  if (projectDeadline && unfinishedTasks.length > 0) {
    const daysRemaining =
      (projectDeadline - today) / (1000 * 60 * 60 * 24);

    if (daysRemaining >= 0 && daysRemaining <= 7) {
      score += 20;

      factors.push("Project deadline is within 7 days.");

      recommendations.push(
        "Prioritize remaining tasks before the project deadline."
      );
    }
  }

  // 3. High-priority unfinished tasks.
  if (highPriorityTasks.length > 0) {
    const points = Math.min(highPriorityTasks.length * 5, 15);
    score += points;

    factors.push(
      `${highPriorityTasks.length} unfinished high-priority task(s) remain.`
    );

    recommendations.push(
      "Focus on completing high-priority tasks first."
    );
  }

  // 4. Compare elapsed schedule with completed task percentage.
  if (
    projectStart &&
    projectDeadline &&
    projectDeadline > projectStart &&
    tasks.length > 0
  ) {
    const totalDuration = projectDeadline - projectStart;
    const elapsedDuration = today - projectStart;

    const expectedProgress = Math.max(
      0,
      Math.min(1, elapsedDuration / totalDuration)
    );

    const completedCount = tasks.filter(isCompleted).length;
    const actualProgress = completedCount / tasks.length;

    if (actualProgress < expectedProgress) {
      const progressGap = expectedProgress - actualProgress;
      const points = Math.min(
        Math.ceil(progressGap * 40),
        20
      );

      score += points;

      factors.push(
        "Task completion is behind the expected project schedule."
      );

      recommendations.push(
        "Review the remaining workload and redistribute tasks if needed."
      );
    }
  }

  score = Math.min(score, 100);

  let riskLevel = "Low";

  if (score >= 60) {
    riskLevel = "High";
  } else if (score >= 30) {
    riskLevel = "Medium";
  }

  if (factors.length === 0) {
    factors.push("No significant project risk factors detected.");
    recommendations.push(
      "Continue monitoring task progress and deadlines."
    );
  }

  return {
    projectId: project._id,
    riskScore: score,
    riskLevel,
    factors,
    recommendations,
    unfinishedTaskCount: unfinishedTasks.length,
    overdueTaskCount: overdueTasks.length,
  };
}

async function getProjectRisk(project, today = new Date()) {
  const tasks = await Task.find({
    projectId: project._id,
  }).lean();

  return calculateProjectRisk(project, tasks, today);
}

module.exports = {
  calculateProjectRisk,
  getProjectRisk,
};
