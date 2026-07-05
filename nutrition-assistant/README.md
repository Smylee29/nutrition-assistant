# 🥗 NutriAssist — Nutrition Assistant App

A full-stack **MERN** application for nutrition tracking, meal planning, and client management.  
Features a **Smart Dual-Database Fallback** that automatically switches from MongoDB Atlas → Local MongoDB → In-Memory MongoDB so the app **never crashes** due to network or IP issues.

---

## 📁 Project Structure

```
nutrition-assistant/
├── backend/
│   ├── config/
│   │   └── db.js               ← Smart dual-DB fallback logic
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── clientController.js
│   │   ├── mealPlanController.js
│   │   ├── progressController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js             ← JWT protect + RBAC authorize
│   │   └── errorHandler.js     ← Centralized error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Client.js           ← Auto-calculates BMR & TDEE
│   │   ├── MealPlan.js         ← Auto-aggregates meal totals
│   │   └── Progress.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── clientRoutes.js
│   │   ├── mealPlanRoutes.js
│   │   ├── progressRoutes.js
│   │   └── adminRoutes.js
│   ├── seed/
│   │   └── seedData.js         ← Populates DB with mock data
│   ├── .env.example
│   ├── package.json
│   └── server.js               ← Express entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── api/
    │   │   └── axiosInstance.js  ← Axios + JWT interceptors
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   └── ProtectedRoute.js
    │   ├── context/
    │   │   └── AuthContext.js    ← Global auth state
    │   ├── pages/
    │   │   ├── Auth/
    │   │   │   ├── Login.js
    │   │   │   └── Register.js
    │   │   ├── Dashboard/
    │   │   │   └── Dashboard.js  ← Charts + stat cards
    │   │   ├── Profile/
    │   │   │   ├── Profile.js
    │   │   │   └── Clients.js
    │   │   ├── MealPlan/
    │   │   │   └── MealPlans.js
    │   │   ├── Progress/
    │   │   │   └── Progress.js
    │   │   └── Admin/
    │   │       └── AdminDashboard.js
    │   ├── App.js
    │   └── index.js
    ├── .env.example
    └── package.json
```

---

## 🚀 Quick Start (Step-by-Step)

### Prerequisites
- Node.js v18+ (check: `node -v`)
- npm v9+ (check: `npm -v`)
- Git

---

### Step 1 — Clone / Download the project

```bash
# If using git
git clone <your-repo-url>
cd nutrition-assistant

# Or simply extract the zip and cd into the folder
```

---

### Step 2 — Set up the Backend

```bash
cd backend
npm install
```

Copy the environment file:
```bash
cp .env.example .env
```

Open `.env` and edit:
```env
PORT=5000
NODE_ENV=development

# --- Option A: MongoDB Atlas (recommended for production) ---
MONGO_URI=mongodb+srv://yourUser:yourPass@cluster.mongodb.net/nutrition_assistant?retryWrites=true&w=majority

# --- Option B: Force local/in-memory (no Atlas needed) ---
USE_LOCAL_FALLBACK=true

JWT_SECRET=replace_this_with_a_long_random_string
JWT_EXPIRE=7d

ADMIN_EMAIL=admin@nutrition.app
ADMIN_PASSWORD=Admin@1234
```

> **No Atlas?** Just set `USE_LOCAL_FALLBACK=true` — the app will use your local MongoDB or auto-start an in-memory DB. Zero setup needed.

---

### Step 3 — Seed the Database

```bash
# Still in /backend
npm run seed
```

This creates:
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@nutrition.app | Admin@1234 |
| Dietitian (approved) | priya@nutrition.app | Dietitian@1234 |
| Dietitian (pending) | arjun@nutrition.app | Dietitian@1234 |
| User | rahul@nutrition.app | User@1234 |
| User | sneha@nutrition.app | User@1234 |
| User | vikram@nutrition.app | User@1234 |

---

### Step 4 — Start the Backend Server

```bash
# Development (auto-restart on file change)
npm run dev

# OR Production
npm start
```

You should see:
```
[DB] ✅ Connected via MongoDB Atlas: mongodb+srv://***@cluster...
🚀 Server running on http://localhost:5000
   Health check: http://localhost:5000/api/health
```

---

### Step 5 — Set up the Frontend

Open a **new terminal**:

```bash
cd nutrition-assistant/frontend
npm install
```

Copy and configure:
```bash
cp .env.example .env
```

`.env` contents (defaults work out of the box):
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_APP_NAME=Nutrition Assistant
```

---

### Step 6 — Start the Frontend

```bash
npm start
```

The app opens at **http://localhost:3000** 🎉

---

## 🔌 API Endpoints Reference

### Auth (`/api/auth`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/register` | Public | Register a new user |
| POST | `/login` | Public | Login and get JWT |
| GET | `/me` | Private | Get current user info |

### Client Profiles (`/api/clients`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/profile` | Private | Get my profile |
| POST | `/profile` | Private | Create/Update my profile |
| GET | `/` | Dietitian/Admin | Get all clients |
| GET | `/:id` | Dietitian/Admin | Get client by ID |
| DELETE | `/:id` | Admin | Delete client |

### Meal Plans (`/api/mealplans`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/mine` | Private | Get my meal plans |
| POST | `/` | Dietitian/Admin | Create meal plan |
| GET | `/client/:id` | Dietitian/Admin | Plans for a client |
| GET | `/:id` | Private | Get single plan |
| PUT | `/:id` | Dietitian/Admin | Update plan |
| DELETE | `/:id` | Dietitian/Admin | Delete plan |

### Progress (`/api/progress`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/` | Private | Log daily progress |
| GET | `/` | Private | Get my logs |
| GET | `/user/:id` | Dietitian/Admin | Get user logs |
| DELETE | `/:id` | Private | Delete log |

### Admin (`/api/admin`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/stats` | Admin | System statistics |
| GET | `/users` | Admin | All users (paginated) |
| PATCH | `/users/:id/approve` | Admin | Toggle dietitian approval |
| PATCH | `/users/:id/role` | Admin | Change user role |
| DELETE | `/users/:id` | Admin | Delete user + data |

---

## 🛡️ Role-Based Access Control (RBAC)

| Feature | User | Dietitian | Admin |
|---------|------|-----------|-------|
| Dashboard | ✅ | ✅ | ✅ |
| Own Profile CRUD | ✅ | ✅ | ✅ |
| View all Clients | ❌ | ✅ | ✅ |
| Create Meal Plans | ❌ | ✅ | ✅ |
| Delete Meal Plans | ❌ | Own only | ✅ |
| Log Progress | ✅ | ✅ | ✅ |
| View Others' Progress | ❌ | ✅ | ✅ |
| Admin Dashboard | ❌ | ❌ | ✅ |
| Approve Dietitians | ❌ | ❌ | ✅ |
| Delete Users | ❌ | ❌ | ✅ |

---

## 🗄️ Database Fallback Logic

The connection strategy in `config/db.js` tries in order:

```
1. USE_LOCAL_FALLBACK=true in .env  →  Skip Atlas, go to step 3
2. MongoDB Atlas (MONGO_URI)         →  If success: DONE ✅
3. Local MongoDB (127.0.0.1:27017)  →  If success: DONE ✅
4. In-Memory MongoDB (no install)   →  Always works ✅
```

> **In-memory mode** is perfect for development and demos. Data resets on server restart.

---

## 🧪 Running with Postman

Import the collection below, set the `base_url` variable to `http://localhost:5000`, then run **Login** first to auto-capture the `token` variable used by all other requests.

---

## 🔧 Environment Variables Reference

### Backend `.env`
| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | 5000 | Express server port |
| `NODE_ENV` | No | development | Environment mode |
| `MONGO_URI` | No* | — | MongoDB Atlas connection string |
| `USE_LOCAL_FALLBACK` | No | false | Force local/in-memory DB |
| `LOCAL_MONGO_URI` | No | mongodb://127.0.0.1:27017/nutrition_assistant | Local DB URI |
| `JWT_SECRET` | **Yes** | — | Secret for signing JWTs |
| `JWT_EXPIRE` | No | 7d | JWT expiry duration |
| `ADMIN_EMAIL` | No | admin@nutrition.app | Seed admin email |
| `ADMIN_PASSWORD` | No | Admin@1234 | Seed admin password |

*If not set, falls back to local/in-memory.

### Frontend `.env`
| Variable | Default | Description |
|----------|---------|-------------|
| `REACT_APP_API_URL` | http://localhost:5000/api | Backend API URL |
| `REACT_APP_APP_NAME` | Nutrition Assistant | App display name |

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Bootstrap 5, Chart.js, Axios |
| Backend | Node.js, Express.js (MVC), express-validator |
| Database | MongoDB, Mongoose, mongodb-memory-server (fallback) |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Dev Tools | Nodemon, Morgan, dotenv |

---

## 🐛 Common Issues & Fixes

**`npm run seed` fails with "Cannot find module"**
```bash
# Make sure you're inside the /backend folder
cd backend && npm run seed
```

**Frontend shows "Network Error"**
- Check backend is running on port 5000
- Verify `REACT_APP_API_URL` in `frontend/.env`
- The `"proxy": "http://localhost:5000"` in `frontend/package.json` handles this in development

**MongoDB Atlas "IP not whitelisted" error**
- Set `USE_LOCAL_FALLBACK=true` in `backend/.env` — the app switches automatically

**Port 5000 already in use**
```bash
# Kill the process using port 5000
npx kill-port 5000
# Then restart
npm run dev
```
