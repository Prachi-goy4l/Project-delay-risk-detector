---
schema: clarification-answers/v1
status: submitted
generated_at: "2026-12-28T16:36:21.020Z"
scope: [frontend, backend, generic]
questions_file: clarification-questions.json
---

# Rearchitecture Clarification Answers

## 🖥️ Frontend

- **F1** Which target frontend framework and version should remain or be confirmed for frontend integration?
  - answer: Keep existing React/Vite version unchanged
  - source: user
- **F2** Which target component or UI library should be used for the frontend, if frontend code is changed?
  - answer: Keep existing library unchanged
  - source: user
- **F4** What design system or token source should govern the intact frontend?
  - answer: No UI changes
  - source: user
- **F5** Which accessibility standard should apply if frontend integration code is changed?
  - answer: WCAG 2.1 AA
  - source: user
- **F6** Which browser and runtime targets should frontend integration support?
  - answer: modern evergreen (Chrome, Firefox, Safari, Edge — latest 2 major versions)
  - source: user
- **F7** Should the intact frontend retain its existing responsive behavior?
  - answer: Match existing layout exactly
  - source: user
- **F8** Which locales should remain in scope for frontend integration?
  - answer: preserve current locales; keep existing i18n library if present
  - source: default applied
- **F9** Which client-side state management pattern should remain for frontend integration?
  - answer: preserve existing pattern if identifiable; otherwise recommend minimal (component state + server-state library)
  - source: user
- **F10** Which routing strategy should remain for frontend integration?
  - answer: React Router
  - source: user

## ⚙️ Backend

- **B1** Which Node.js and Express major versions should the parallel backend use?
  - answer: Node.js 22 + Express 5
  - source: user
- **B2** Which existing backend API contract policy must the Node.js backend follow?
  - answer: must preserve
  - source: user
- **B3** How should data move or be shared between the Java backend and the new MongoDB backend?
  - answer: TBD / assess in research phase
  - source: user
- **B4** Which authentication and authorization mechanism should the parallel backend preserve?
  - answer: preserve existing auth mechanism; detect from codebase
  - source: user
- **B5** What latency, throughput, and availability targets should the Node.js backend meet?
  - answer: match current production baseline; no regression
  - source: default applied

## 📋 General

- **G1** What success criteria define completion of this parallel backend rewrite?
  - answer: feature parity with the current system; all existing user-facing behaviors preserved
  - source: user
- **G2** Which components, behaviors, or changes are explicitly out of scope?
  - answer: The Java backend must remain unchanged and intact.
  - source: user
- **G3** Which existing-test policy should govern verification after migration?
  - answer: must pass
  - source: user
- **G4** Where should the new Node.js/Express/MongoDB backend be added?
  - answer: Add inside the current workspace alongside the Java backend
  - source: user
- **G5** Any additional constraints, exclusions, dependencies, compliance rules, or operational requirements?
  - answer: None beyond the decisions listed in this specification.
  - source: user
