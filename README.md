# RoboLearn — Full-Stack Interactive Circuit Learning Platform

RoboLearn is an interactive robotics and circuit learning simulator monorepo with a full-stack architecture featuring a React frontend, Node.js/Express backend API, and a custom physics and circuit simulation engine.

---

## 🏗️ Repository Architecture

This repository is structured as a clean client-server monorepo using npm workspaces:

```
robolearn/
├── client/                     # 🌐 Frontend React Application (Vite + Tailwind CSS)
│   ├── public/                 # Static public assets, icons, logos
│   ├── src/
│   │   ├── circuit-core/       # Core simulation integration & types
│   │   ├── components/         # UI components, PinCanvas, CircuitToolbar, CodeEditor
│   │   │   └── admin/          # Admin portal components (Sections, editors)
│   │   ├── contexts/           # React contexts (ProjectContext with live API sync)
│   │   ├── data/               # Component libraries & reference data
│   │   ├── hooks/              # Custom React hooks
│   │   ├── pages/              # Pages: Home, Projects, CircuitBuilder, SimulatorPage, Admin
│   │   │   └── Admin/          # Admin pages (Dashboard, Projects, Components, Results)
│   │   ├── store/              # Zustand simulation & project state stores
│   │   ├── App.jsx             # Main router & navigation shell
│   │   ├── index.css           # Global Tailwind stylesheet
│   │   └── main.jsx            # React root mount
│   ├── package.json            # Client dependencies & scripts
│   └── vite.config.js          # Vite config with API proxy to port 4000
│
├── server/                     # ⚙️ Backend REST API (Node.js + Express + TypeScript)
│   ├── assets/                 # Default component icons and reference pinouts
│   ├── seed-data/              # Seed JSON data for components and practical projects
│   ├── src/
│   │   ├── auth/               # JWT authentication & role-based middleware
│   │   ├── config/             # Environment & MongoDB connection config
│   │   ├── controllers/        # Project, Component, Student, and Result controllers
│   │   ├── models/             # Mongoose schemas (User, Practical, Component, Progress)
│   │   ├── routes/             # Express route definitions (/api/projects, /api/auth, etc.)
│   │   ├── scripts/            # Database seeding scripts (seed.ts)
│   │   └── server.ts           # Express server entry point (Port 4000)
│   ├── uploads/                # User uploaded circuit diagrams and assets
│   ├── .env                    # Server environment configuration
│   └── package.json            # Server dependencies & scripts
│
├── packages/
│   └── circuit-core/           # 🔌 Shared Circuit & Physics Simulation Engine
│       ├── src/                # Circuit graph, simulation loop, validator, evaluator
│       ├── test/               # Comprehensive simulation engine test suites
│       └── package.json        # Circuit-core package definitions
│
├── .vscode/                    # 💻 VS Code 1-Click Configurations
│   ├── launch.json             # F5 Debugger profiles (Full Stack, Backend, Frontend)
│   ├── tasks.json              # VS Code tasks (Build, Dev, Seed)
│   └── settings.json           # Workspace editor settings
│
├── start-all.cjs               # 🚀 Universal 1-command concurrent runner
├── package.json                # Root monorepo workspace configuration
└── README.md                   # Project documentation
```

---

## ⚡ Quick Start

### Prerequisites
1. **Node.js** `>= 20.x` installed ([nodejs.org](https://nodejs.org/))
2. **MongoDB** installed and running on port `27017`
   - Windows Service: `net start MongoDB`
   - Or start manually: `mongod --dbpath <your-data-directory>`

---

### Option 1: Run in VS Code (Recommended)
1. Open **VS Code**.
2. Click **File > Open Folder...** and select the `robolearn` folder.
3. Press **`F5`** (or go to the **Run and Debug** sidebar and click the green Play button on **`Full Stack: Run Client + Server`**).
4. The integrated terminal will start both the backend API and frontend dev server simultaneously!

---

### Option 2: Run from Terminal
Open a terminal in the `robolearn` root directory and run:

```bash
# Start both Backend (Port 4000) and Frontend (Port 3000) with 1 command:
npm run dev
```

Or run services individually:
```bash
# Start Frontend only (Port 3000)
npm run dev:client

# Start Backend only (Port 4000)
npm run dev:server

# Re-seed the database with default practicals and components
npm run seed

# Build the entire monorepo for production
npm run build
```

---

## 🔐 Credentials & Default Ports

| Service | URL | Details / Credentials |
| :--- | :--- | :--- |
| **Frontend Website** | [http://localhost:3000](http://localhost:3000) | Student practicals, circuit builder, simulation |
| **Admin Portal** | [http://localhost:3000/admin/login](http://localhost:3000/admin/login) | Manage practicals, components, pin mapping |
| **Admin Email** | `admin@robolearn.local` | Default administrator account |
| **Admin Password** | `Admin@1234` | Full access to create & publish practicals |
| **Backend API** | [http://localhost:4000/api](http://localhost:4000/api) | Express REST endpoints |
| **API Health Check** | [http://localhost:4000/api/health](http://localhost:4000/api/health) | Reports server and MongoDB status |

---

## 🔄 Dynamic Synchronization

- Practicals created or edited in the **Admin Portal** are saved directly to MongoDB via `/api/projects`.
- The student website and circuit catalog dynamically fetch live practicals and component definitions directly from the backend API.
- Live edits, circuit diagrams, and pin connections made in admin reflect immediately across the website!
