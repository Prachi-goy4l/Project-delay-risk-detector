
const test = require("node:test");
const assert = require("node:assert/strict");

const {
  calculateProjectRisk,
} = require("../src/services/projectRiskService");

const today = new Date("2026-12-30T00:00:00");

const project = {
  _id: "project123",
  startDate: "2026-12-01",
  deadline: "2027-01-30",
};

test("completed tasks should have low risk", () => {
  const tasks = [
    {
      status: "Completed",
      priority: "High",
      deadline: "2026-12-20",
    },
  ];

const result = calculateProjectRisk(
  { ...project, startDate: null },
  tasks,
  today
);
  assert.equal(result.riskScore, 0);
  assert.equal(result.riskLevel, "Low");
});

test("overdue unfinished tasks should increase risk", () => {
  const tasks = [
    {
      status: "Pending",
      priority: "Medium",
      deadline: "2026-12-20",
    },
  ];

  const result = calculateProjectRisk(
  { ...project, startDate: null },
  tasks,
  today
);

  assert.equal(result.riskScore, 15);
  assert.equal(result.overdueTaskCount, 1);
});

test("high-priority unfinished tasks should increase risk", () => {
  const tasks = [
    {
      status: "In Progress",
      priority: "High",
      deadline: "2027-01-20",
    },
  ];

  const result = calculateProjectRisk(
  { ...project, startDate: null },
  tasks,
  today
);

  assert.equal(result.riskScore, 5);
});

test("risk score should never exceed 100", () => {
  const tasks = Array.from({ length: 15 }, () => ({
    status: "Pending",
    priority: "High",
    deadline: "2026-12-01",
  }));

  const result = calculateProjectRisk(project, tasks, today);

  assert.ok(result.riskScore <= 100);
});

test("risk level should be High when score is at least 60", () => {
  const tasks = Array.from({ length: 4 }, () => ({
    status: "Pending",
    priority: "High",
    deadline: "2026-12-01",
  }));

  const result = calculateProjectRisk(project, tasks, today);

  assert.equal(result.riskLevel, "High");
});
