# 🕒 Job Scheduler System

A **distributed, fault-tolerant job scheduler system** built with **Node.js** and **MongoDB**, featuring RBAC, retry strategies, monitoring, and exactly-once execution guarantees.

---

## 🚀 Features

### ✅ Job Management
- Immediate, one-time, and recurring (cron) jobs
- Priority-based execution
- Retry strategies: fixed or exponential backoff
- Pause, cancel, and ownership enforcement

### ⚙️ Execution Engine
- Exactly-once execution guarantee
- Worker leasing & heartbeat
- Timeout-protected job handlers
- Execution history & metrics

### 🔐 Security
- JWT authentication
- Role-based access control (RBAC)
- Permission-level enforcement
- Admin-only system operations

### 📊 Monitoring
- System health snapshot
- Worker metrics & retry queue visibility
- Full system metrics for admins
- Admin monitoring and kill-switch

---

## 🧱 Tech Stack
- **Node.js (ESM)**
- **Express**
- **MongoDB + Mongoose**
- **Redis** (for distributed locking & queues)
- **node-cron**
- **Joi** (validation)
- **JWT Auth**
- **RBAC** (Roles + Permissions)
- **Winston** (logging)

## ⚡ Installation

```bash
# Clone the repository
git clone https://github.com/AJaySgr/JobSchedulerSystem.git
cd JobSchedulerSystem


## 🔑 RBAC Seeding

After setting up the database, you need to seed the system roles and permissions.

Run the following script:

```bash
node src/modules/rbac/rbac.seed.js


# Install dependencies
npm install

# Start the server
npm start


🛠️ Configuration

Create a .env file in the root directory with the following variables:

PORT=3000
MONGO_URL=mongodb+srv://ajau9560_db_user:rOMyHhTaYHXckZPH@cluster0.dmdnvgu.mongodb.net/job_scheduler
JWT_SECRET=ChronIsBestJob123
JWT_EXPIRES_IN=1d

src
├── app.js # Express app config
├── server.js # Server bootstrap
├── config # Environment & connections
├── middlewares # JWT, RBAC, validation, error handling
├── modules # Features grouped by domain
│ ├── auth # Authentication
│ ├── user # User management
│ ├── job # Job definitions & business logic
│ ├── job-execution # Job run tracking
│ ├── scheduler # Job scheduler & distributed locks
│ ├── retry # Retry & backoff logic
│ ├── monitoring # System metrics APIs
│ ├── logs # Audit & execution logs
│ ├── rbac # Roles & permissions
│ └── shared # Shared enums & constants
├── workers # Scheduler, executor & retry workers
├── routes # Central route registration
├── utils # Helpers (asyncHandler, JWT, backoff, etc.)
└── tests # Unit & integration tests



1️⃣ Authentication

| Endpoint                | Method | Description           | Body / Params               | RBAC          |
| ----------------------- | ------ | --------------------- | --------------------------- | ------------- |
| `/api/v1/auth/register` | POST   | Create a new user     | `{ name, email, password }` | Public        |
| `/api/v1/auth/login`    | POST   | Login & get JWT       | `{ email, password }`       | Public        |
| `/api/v1/auth/logout`   | POST   | Revoke token / logout | `{}`                        | Authenticated |


2️⃣ Users

| Endpoint            | Method | Description                      | Body / Params                 | RBAC          |
| ------------------- | ------ | -------------------------------- | ----------------------------- | ------------- |
| `/api/v1/users`     | GET    | List all users                   | Query params optional         | ADMIN         |
| `/api/v1/users/:id` | GET    | Get user details                 | `id`                          | ADMIN or self |
| `/api/v1/users/:id` | PATCH  | Update user (name, role, active) | `{ name?, role?, isActive? }` | ADMIN         |
| `/api/v1/users/:id` | DELETE | Deactivate user                  | `{}`                          | ADMIN         |
 Admin Operations
| Endpoint                              | Method | Description                         | Body / Params | RBAC  |
| ------------------------------------- | ------ | ----------------------------------- | ------------- | ----- |
| `/api/v1/admin/kill-jobId/:jobId` | POST   | Force release all locks of a jobs | `jobId`    | ADMIN |

3️⃣ RBAC (Roles & Permissions)

| Endpoint                   | Method | Description          | Body / Params           | RBAC  |
| -------------------------- | ------ | -------------------- | ----------------------- | ----- |
| `/api/v1/rbac/roles`       | POST   | Create a role        | `{ name, permissions }` | ADMIN |
| `/api/v1/rbac/roles`       | GET    | List all roles       | `-`                     | ADMIN |
| `/api/v1/rbac/roles/:id`   | PATCH  | Update role          | `{ permissions }`       | ADMIN |
| `/api/v1/rbac/permissions` | GET    | List all permissions | `-`                     | ADMIN |



4️⃣ Jobs
| Endpoint           | Method | Description                            | Body / Params                                                                                  | RBAC        |
| ------------------ | ------ | -------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------- |
| `/api/v1/jobs`     | POST   | Submit a job                           | `{ name, type, payload, schedule: { type, runAt?, cron?, timezone? }, priority, retryPolicy }` | Auth        |
| `/api/v1/jobs`     | GET    | List jobs                              | `query params: status, ownerId`                                                                | Auth        |
| `/api/v1/jobs/:id` | GET    | Job details                            | `id`                                                                                           | Auth        |
| `/api/v1/jobs/:id` | PATCH  | Update job (reschedule, pause, cancel) | `{ status?, nextRunAt?, priority? }`                                                           | Owner/Admin |
| `/api/v1/jobs/:id` | DELETE | Delete / deactivate job                | `{}`                                                                                           | Owner/Admin |

5️⃣ Job Executions & Retry Queue

| Endpoint                            | Method | Description                  | Body / Params | RBAC  |
| ----------------------------------- | ------ | ---------------------------- | ------------- | ----- |
| `/api/v1/job-executions/job/:jobId` | GET    | List all executions of a job | `jobId`       | Auth  |
| `/api/v1/job-executions/run/:runId` | GET    | Get execution details        | `runId`       | Auth  |
| `/api/v1/retry-queue`               | GET    | Pending retries              | `-`           | ADMIN |
| `/api/v1/retry-queue/:id/retry`     | POST   | Force retry                  | `id`          | ADMIN |


6️⃣ Monitoring

| Endpoint                     | Method | Description                                     | Body / Params | RBAC  |
| ---------------------------- | ------ | ----------------------------------------------- | ------------- | ----- |
| `/api/v1/monitoring/system`  | GET    | System health snapshot                          | `-`           | ADMIN |
| `/api/v1/monitoring/workers` | GET    | Worker metrics                                  | `-`           | ADMIN |
| `/api/v1/monitoring/full`    | GET    | Full metrics (jobs + workers + retry + process) | `-`           | ADMIN |




## 📬 Postman Collection

A ready-to-use Postman collection is available to test all API endpoints.

- Import the collection: [Job Scheduler System Postman Collection](https://drive.google.com/file/d/10gTrBuaCR85RgphwiHBEVP-QEfGe9N3N/view)
- Environment variables included for:
  - `BASE_URL` (e.g., http://localhost:3000/api/v1)
  - `JWT_TOKEN` (for authenticated requests)

You can download or import it directly into Postman to quickly try out:
- Authentication endpoints
- User management
- Job scheduling & execution
- Monitoring and admin operations
