# WorkSphere -- AI-Powered Project Management & Delay Risk Assessment

WorkSphere is a project management application for organizing projects,
managing tasks, and monitoring project progress. It includes a **Project
Delay Risk Indicator** that combines rule-based scoring with
AI-generated explanations and recommendations.

## Features

-   **Project and task management:** Create, view, update, and delete
    projects and tasks.
-   **Project progress tracking:** View project and task status in the
    dashboard.
-   **Rule-based delay risk assessment:** Calculates a risk score from
    0--100 using project and task information such as overdue unfinished
    tasks, task priority, deadlines, and project progress.
-   **Risk levels:** Classifies the calculated score as Low, Medium, or
    High.
-   **AI-generated insights:** Uses **Llama 3.2 through Ollama** to
    produce a plain-language project summary, delay outlook, key risks,
    and recommended actions.
-   **Structured AI response:** Validates the generated response before
    returning it to the dashboard.
-   **Authentication and access control:** Project risk endpoints use
    the application's existing authentication and project-access checks.
-   **Automated backend tests:** Uses Node.js's built-in test runner and
    Supertest for backend and risk-service tests.

> **Note:** The numerical risk score is calculated by the rule-based
> service. The LLM provides supplementary analysis; it does not train a
> predictive model or guarantee whether a project will be delayed.

## Technology Stack

### Frontend

-   React
-   Vite
-   React Router
-   Axios

### Backend

-   Node.js
-   Express
-   MongoDB
-   Mongoose
-   JSON Web Tokens (JWT)

### AI Integration

-   Ollama
-   Llama 3.2
-   Ollama local HTTP API

## Application Architecture

``` text
React Dashboard
      |
      | HTTP request
      v
Node.js / Express API
      |
      +---- Rule-based Project Risk Service
      |          |
      |          +---- Risk score, level, factors,
      |                and recommendations
      |
      +---- AI Risk Service
                 |
                 v
          Ollama Local API
                 |
                 v
            Llama 3.2
                 |
                 v
       Structured AI insights
                 |
                 v
          React Dashboard
```

The rule-based service calculates the numerical risk assessment. The AI
service receives relevant project data, task data, and the existing
assessment, then generates additional context and recommendations.

## Project Structure

The repository is organized into separate frontend and backend
applications. The relevant backend files include:

``` text
PMS/
├── backend/
│   └── node-backend/
│       ├── src/
│       │   ├── config/
│       │   ├── controllers/
│       │   ├── routes/
│       │   └── services/
│       │       ├── projectRiskService.js
│       │       └── projectRiskAIService.js
│       └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── styles/
    │   └── utils/
    └── package.json
```

Other files and folders may exist in the repository and are omitted from
this overview.

## Prerequisites

Install the following before running the application:

-   Node.js (version 22 or later is recommended for the backend)
-   npm
-   MongoDB database access
-   Ollama

Download Ollama from: https://ollama.com/download

Pull the model:

``` bash
ollama pull llama3.2
```

Check that the model is installed:

``` bash
ollama list
```

Ollama normally exposes its local API at `http://localhost:11434`.

## Setup and Run

### 1. Clone the repository

``` bash
git clone <your-repository-url>
cd PMS
```

### 2. Configure the backend

Open a terminal in the backend directory:

``` bash
cd backend/node-backend
npm install
```

Create the backend environment file at the location expected by the
backend configuration (`backend/.env` in this project setup).

Add the MongoDB connection string, JWT/authentication secrets, and any
other environment variables required by `src/config/env.js`.

The AI service uses the following optional model setting:

``` env
OLLAMA_MODEL=llama3.2:latest
```

The Ollama API URL defaults to:

``` text
http://localhost:11434/api/chat
```

Do not commit `.env` files, database credentials, tokens, or other
secrets to Git.

### 3. Start Ollama

Make sure the Ollama application is running. If it is not already
running, start it with:

``` bash
ollama serve
```

If the terminal reports that port `11434` is already in use, Ollama may
already be running.

### 4. Start the backend

From `backend/node-backend`:

``` bash
npm run dev
```

The backend development server runs on port `8080` in the current
project configuration.

### 5. Start the frontend

Open another terminal:

``` bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite in the terminal.

## Project Risk Indicator

The risk assessment uses project and task information to calculate a
score from **0 to 100**.

The current rule-based assessment considers:

-   Overdue unfinished tasks
-   Unfinished high-priority tasks
-   Projects approaching their deadline with unfinished work
-   Actual project progress compared with expected schedule progress

The risk levels are:

    Risk score Risk level
  ------------ ------------
      Below 30 Low
        30--59 Medium
       60--100 High

The AI analysis supplements this assessment with:

-   `summary` -- a plain-language explanation of the project situation
-   `delayOutlook` -- Low, Moderate, High, or Uncertain
-   `keyRisks` -- risks identified from the supplied project and task
    data
-   `recommendedActions` -- suggested actions for the project manager
-   `confidenceNote` -- a note about the limitations or sufficiency of
    the available information

AI-generated insights are estimates based on the supplied data. They
should be treated as decision support, not as guaranteed predictions.

## API Endpoints

The project risk endpoints include:

  -----------------------------------------------------------------------------
  Method                  Endpoint                      Purpose
  ----------------------- ----------------------------- -----------------------
  GET                     `/api/projects/:id/risk`      Returns the rule-based
                                                        project risk assessment

  GET                     `/api/projects/:id/risk/ai`   Returns the risk
                                                        assessment with
                                                        AI-generated insights
  -----------------------------------------------------------------------------

These endpoints are protected by the application's existing
authentication and project authorization logic. A valid authenticated
session/token and permission to access the project are required.

## Running Backend Tests

From `backend/node-backend`:

``` bash
npm test
```

The backend test suite uses Node.js's built-in test runner. It includes
tests for risk-scoring behavior and API behavior, including
access-control cases.

## Troubleshooting

### Ollama connection error

-   Confirm the Ollama application is running.
-   Check the local API:

``` powershell
Invoke-RestMethod -Uri "http://localhost:11434/api/tags" -Method Get
```

-   Confirm the model is installed:

``` bash
ollama list
```

### AI insights fail but the backend starts

Check that the model name in `OLLAMA_MODEL` matches an installed model.
Also check that Ollama is running and that the backend can reach
`http://localhost:11434`.

### MongoDB or authentication errors

Check the backend environment file and verify that the database
connection and authentication settings match the names and format
expected by the backend configuration.

## Future Improvements

-   Add AI-service fallback handling so the rule-based risk assessment
    remains available when Ollama is offline.
-   Record and display risk history to help users compare assessments
    over time.
-   Add more automated tests for AI response validation and failure
    scenarios.
-   Measure AI response time and evaluate insight quality using
    representative project scenarios.

## Author

**Prachi Goyal**

-   LinkedIn: www.linkedin.com/in/prachi-goyal-b1a580282
