# MediSlot Clinic Appointment Booking System

**Student ID:** `24DCE055` · **Course:** ITUE301 — Advanced Web Development Frameworks (Set B)  
**GitHub Repository:** `https://github.com/Dhrumi12/itue301-exam-24DCE055-B` · **Implementation Commit SHA:** `c250a1bb4a0e96b562e8b8c0979049b9215a5b87`

MediSlot is a full-stack clinic appointment booking platform built with React (Vite), Express.js, and MongoDB (Mongoose). Patients can register, sign in, view live fee calculations, book in-person or video consultations without double-booking, filter appointments, and cancel bookings. Doctors have a lazy-loaded Doctor Panel, availability toggling with cache invalidation, and forward-only appointment status progression.

---

## Folder Structure

```text
.
├── backend/
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFound.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/
│   │   ├── cache.js
│   │   └── constants.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/client.js
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
└── README.md
```

---

## MongoDB Setup Steps

1. Start MongoDB locally (or use a MongoDB Atlas connection string):
   ```bash
   mongod --dbpath /tmp/medislot-db --port 27017
   ```
2. Copy `backend/.env.example` to `backend/.env` and configure:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=5001
   ```
3. Seed initial doctors (including one with `isAvailable: false`) and demo accounts:
   ```bash
   cd backend
   npm run seed
   ```
   Seeded credentials:
   - **Patient:** `patient@medislot.com` / `Patient@123`
   - **Doctor:** `doctor@medislot.com` / `Doctor@123`

---

## Run Instructions

### Backend
```bash
cd backend
npm install
npm start
# or: node server.js
```
The Express API runs at `http://localhost:5001` (base path `/api/v1`).

### Frontend
1. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5001
   ```
2. Install dependencies and start Vite:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Build for production:
   ```bash
   cd frontend
   npm run build
   ```

---

## REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`bcrypt` hash, role always `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and issue 1h JWT (`id`, `role`) |
| `GET` | `/api/v1/doctors` | Public | List doctors with `node-cache` (60s TTL, `X-Cache: MISS/HIT`) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate `doctors:all` cache |
| `POST` | `/api/v1/appointments` | Patient | Validate payload, prevent slot clashes, compute fee, emit reminder event |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments sorted newest first |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner | Cancel own `booked` appointment (403 if not owner) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Move forward only (`booked → checked-in → in-consultation → completed`) |

---

## Richardson Maturity Model (Task 3)

This API reaches **Level 2** of the Richardson Maturity Model because it models distinct domain resources (`/auth`, `/doctors`, `/appointments`) and uses standard HTTP verbs (`GET`, `POST`, `PATCH`) together with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not embed HATEOAS hypermedia control links for next available state transitions.

---

## Lazy Loading Bundle Size Comparison (Task 2)

Measured from `npm run build` (`vite build`) before and after converting `DoctorPanel` to `React.lazy` + `Suspense`:

| Build State | Main JS Bundle (`index-*.js`) | Gzip Size | Lazy Chunk (`DoctorPanel-*.js`) |
| :--- | :--- | :--- | :--- |
| Before lazy loading (static import) | `237.64 kB` | `79.46 kB` | None (bundled into main) |
| After lazy loading (`React.lazy` + `Suspense`) | `238.08 kB` | `79.80 kB` | `0.86 kB` (`0.50 kB` gzip) |

`DoctorPanel` is emitted into its own separate chunk (`DoctorPanel-CCPBB_ZC.js`, `0.86 kB`) that is fetched on demand only when `/doctor` is visited (the `0.44 kB` increase in the main chunk comes from Vite's runtime `__vitePreload` helper).

---

## Cache Response-Time Evidence (Task 5)

Measured on `GET /api/v1/doctors` across 3 `MISS` (cache cold / invalidated via `PATCH /api/v1/doctors/:id`) and 3 `HIT` requests:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| 1 | `5.23 ms` | `1.83 ms` |
| 2 | `0.98 ms` | `1.51 ms` |
| 3 | `1.99 ms` | `1.44 ms` |
| **Average** | **`2.73 ms`** | **`1.59 ms`** |

*(Server-side handler times logged by `requestLogger` also dropped from an average of `1.62 ms` on `MISS` to `0.12 ms` on `HIT`.)*  
In-memory `node-cache` hits avoid MongoDB query execution, BSON deserialization, and network round-trips, cutting response latency significantly—especially during morning traffic spikes.

---

## Scaling Analysis (Task 5)

Running 3 Express instances behind a load balancer breaks all three in-process mechanisms because each instance maintains isolated local memory rather than stateless shared state. First, `node-cache` becomes inconsistent across instances (invalidating `'doctors:all'` on one instance leaves stale data on the other two), so it should be replaced with a shared external cache like **Redis**. Second, the in-process `EventEmitter` loses background reminder jobs if an instance crashes and cannot distribute work across nodes, so it should be replaced with a durable message broker or job queue like **BullMQ (Redis)** or **RabbitMQ**. Third, the `findOne` + `save` slot-clash check has a race condition across concurrent requests on different instances, so uniqueness must be enforced atomically in MongoDB using a **partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }` so every backend instance remains stateless.
