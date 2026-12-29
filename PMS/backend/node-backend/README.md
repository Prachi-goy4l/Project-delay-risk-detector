# Worksphere PMS MERN Backend

Express + Mongoose + JWT backend following a standard **MERN MVC architecture**.

## Folder Structure

```text
backend/node-backend/
├── package.json
├── Dockerfile
├── .env.example
├── README.md
├── src/
│   ├── app.js                 # Express app setup (middleware, routes, error handling)
│   ├── server.js              # Entry point (Mongoose connection, seeding, HTTP listener)
│   ├── config/
│   │   ├── env.js             # Environment configuration (PORT, MONGODB_URI, JWT_SECRET, etc.)
│   │   ├── db.js              # Mongoose connection & disconnect
│   │   └── seeder.js          # First-run seed loader mapping seed.json to ObjectIds
│   ├── data/
│   │   └── seed.json          # Sample seed data for fresh databases
│   ├── middlewares/
│   │   ├── auth.js            # JWT Bearer verification & role guards
│   │   ├── cors.js            # CORS headers & preflight handling
│   │   ├── notFound.js        # 404 JSON fallback
│   │   └── errorHandler.js    # Mongoose / JWT / ApiError centralized handler
│   ├── utils/
│   │   ├── ApiError.js        # Custom HTTP error class
│   │   └── asyncHandler.js    # Async controller error forwarder
│   ├── models/                # Mongoose Schemas & Models
│   │   ├── schemaOptions.js   # Shared ObjectId -> string `id` JSON transform
│   │   ├── User.js            # bcryptjs password hashing + comparePassword()
│   │   ├── Project.js
│   │   ├── TeamMember.js
│   │   ├── Task.js
│   │   ├── Meeting.js
│   │   ├── MeetingRequest.js
│   │   ├── Notification.js
│   │   ├── Note.js
│   │   └── index.js
│   ├── controllers/
│   │   ├── authController.js  # /api/auth/register, /login, /me
│   │   ├── createCrudController.js
│   │   ├── userController.js
│   │   ├── projectController.js
│   │   ├── teamMemberController.js
│   │   ├── taskController.js
│   │   ├── meetingController.js
│   │   ├── meetingRequestController.js
│   │   ├── notificationController.js
│   │   ├── noteController.js
│   │   └── index.js
│   └── routes/
│       ├── authRoutes.js
│       ├── createResourceRouter.js
│       ├── userRoutes.js
│       ├── projectRoutes.js
│       ├── teamMemberRoutes.js
│       ├── taskRoutes.js
│       ├── meetingRoutes.js
│       ├── meetingRequestRoutes.js
│       ├── notificationRoutes.js
│       ├── noteRoutes.js
│       └── index.js
└── tests/
    └── api.test.js            # Unit & API tests (node:test + supertest)
```

## Run locally

Requirements: Node.js 22+ and MongoDB.

```powershell
cd backend/node-backend
npm install
$env:MONGODB_URI = "mongodb://127.0.0.1:27017/worksphere_pms"
$env:JWT_SECRET = "change-this-secret"
npm start
```

## Auth & API Endpoints

- `GET /api/health` — Health check
- `POST /api/auth/register` — Create employee account, returns `{ token, user }`
- `POST /api/auth/login` — Authenticate with email/password, returns `{ token, user }`
- `GET /api/auth/me` — Get current authenticated user (`Authorization: Bearer <token>`)
- Protected CRUD resources (`/api/users`, `/api/projects`, `/api/teamMembers`, `/api/tasks`, `/api/meetings`, `/api/meetingRequests`, `/api/notifications`, `/api/notes`) — Require `Authorization: Bearer <token>`

Run tests with `npm test`.
