# Gopi's Home

> **Learn. Build. Grow.**  
> *Personal Cloud Engineering Workspace for MCA Computer Science preparation towards a Cloud Engineer / Junior DevOps Engineer career.*

---

## 1. Project Overview

**Gopi's Home** is a production-grade, highly structured personal learning platform and academic oversight workspace. Designed with a strictly monochromatic, minimalist SaaS visual identity, it provides an engineering-first environment for tracking a comprehensive 12-week, 72-day Cloud & DevOps curriculum.

The platform provides dual distinct personas:
1. **The Owner (Gopinath):** Complete access to manage daily lessons, record practical laboratory evidence, track real-world infrastructure capstone projects, calibrate a 12-domain technical skills matrix, and synthesize technical notes and incident debugging playbooks.
2. **The Professor (Faculty Mentor):** A strictly read-only academic oversight portal enabling direct verification of student progress, review of submitted GitHub repositories and terminal screenshots, inspection of learning reflections, and submission of academic evaluation feedback.

---

## 2. Core Features

- **Monochromatic Minimalist SaaS UI:** Strictly black-and-white visual architecture (`#FFFFFF`, `#111111`, `#F5F5F5`, `#E5E5E5`, `#737373`) using the Inter typeface and Lucide icons, ensuring zero cognitive distraction.
- **Password-Only Authentication:** Intuitive, streamlined login flows at `/` (Professor) and `/owner` (Owner) with no username or email prompts; identity is resolved securely on the backend.
- **12-Week Cloud & DevOps Curriculum:** 72 structured learning days covering Linux internals, networking, Python automation, AWS core infrastructure, Docker, CI/CD with Jenkins and GitHub Actions, Kubernetes orchestration, Ansible, Terraform, and a production capstone.
- **16-Element Daily Lesson Structure:** Every lesson incorporates objectives, core concepts, official documentation, step-by-step practical commands, expected outputs, troubleshooting exercises, assignments, checklists, evidence uploads, and reflections.
- **Hands-On Practical Labs Workspace:** 12 production-grade laboratory specs with problem statements, execution steps, expected terminal outputs, and evidence verification.
- **Portfolio Projects Showcase:** 5 end-to-end capstones (Linux Server Monitor, AWS Web Application Deployment, Docker CI/CD Pipeline, Cloud Infrastructure Automation, and Cloud DevOps Capstone) featuring live URLs, repository links, and architecture highlights.
- **Technical Competency Matrix:** 12 skill domains (Linux, Networking, Python, Bash, AWS, Git, CI/CD, Docker, Kubernetes, Ansible, Terraform, Monitoring & Security) with manual proficiency calibration (`Beginner`, `Basic`, `Intermediate`, `Advanced`).
- **Engineering Notes & Incident Logs:** Three dedicated partitions for Technical Cheatsheets, Doubts & Root Cause Resolutions, and Daily Reflections.
- **Progress Analytics & Monochrome Charts:** 100% database-calculated completion metrics and SVG charts with zero simulated analytics.
- **Faculty Oversight & Review:** Chronological activity timeline, artifact inspection modal, and feedback evaluation system.

---

## 3. Technology Stack

### Frontend Architecture
- **Framework:** React 18 with TypeScript 5
- **Build Tool:** Vite 5
- **Styling:** Tailwind CSS with shadcn/ui design principles
- **Icons:** Lucide React
- **Routing:** React Router v6

### Backend & Persistence
- **Runtime:** Node.js (v20+ LTS / v24+)
- **Primary Persistence Engine:** Supabase PostgreSQL (Production Cloud) / Built-in SQLite via `node:sqlite` (Self-Contained Mode)
- **Security & Crypto:** Salted `scrypt` hashing, constant-time `timingSafeEqual` comparison, HMAC-SHA256 JWT sessions with unique `jti` nonces
- **Storage:** Supabase Storage (`evidence` bucket) / Local secure filesystem storage with path traversal sanitization and 5MB image MIME whitelisting

---

## 4. Folder Structure

```text
skilltrack/
├── .github/                     # CI/CD workflows and automated pipelines
├── dist/                        # Optimized production build bundle
├── public/                      # Static public web assets
├── scripts/                     # Automated QA, security audit, and E2E test suites
│   ├── test-phase8-security-and-backend.cjs   # 48-point backend & RBAC audit
│   ├── test-phase8-e2e-all-viewports.cjs      # Puppeteer multi-viewport tests
│   └── test-phase9-production-verify.cjs      # Production deployment verification
├── server/                      # Backend API, database engine, and auth handlers
│   ├── data/                    # Persistent database storage and file uploads
│   │   ├── gopis_home.db        # SQLite database file (local mode)
│   │   └── uploads/             # Practical lab screenshots and evidence
│   ├── authHandler.ts           # Authentication route handler
│   ├── authService.ts           # Salted scrypt hashing and JWT lifecycle
│   ├── curriculumData.ts        # Full 72-day MCA curriculum syllabus
│   ├── curriculumEnrichment.ts  # 16-element lesson models and lab catalog
│   ├── dataHandler.ts           # Database CRUD endpoints and RBAC enforcement
│   ├── db.ts                    # 16-table relational schema and seed engine
│   └── prodServer.ts            # Production HTTP server with security headers
├── src/                         # Frontend React source code
│   ├── components/              # Reusable UI widgets and modals
│   │   ├── auth/                # ProtectedRoute and role authorization guards
│   │   ├── layout/              # Header, Dark Sidebar, and MobileNav drawer
│   │   └── ui/                  # Button, Card, Badge, Input, ProgressBar
│   ├── context/                 # AuthContext and session state management
│   ├── data/                    # Static UI helpers and profile metadata
│   ├── pages/                   # Application views
│   │   ├── HomeDashboard.tsx        # Personal workspace overview
│   │   ├── LearningPathPage.tsx     # 12-week / 72-day curriculum roadmap
│   │   ├── MyNotesPage.tsx          # Technical notes, doubts & reflections
│   │   ├── MySkillsPage.tsx         # 12-domain competency matrix
│   │   ├── OwnerDashboard.tsx       # System admin control center
│   │   ├── OwnerLoginPage.tsx       # Restricted owner login (/owner)
│   │   ├── PracticalLabsPage.tsx    # Hands-on laboratory workspace
│   │   ├── ProfessorDashboard.tsx   # Academic faculty oversight portal
│   │   ├── ProfessorLoginPage.tsx   # Root professor login (/)
│   │   ├── ProgressPage.tsx         # Database analytics & monochrome charts
│   │   └── ProjectsPage.tsx         # 5 capstone portfolio systems
│   ├── services/                # Strongly-typed API client (api.ts)
│   ├── types/                   # TypeScript interfaces and entity types
│   ├── App.tsx                  # Client router and route definitions
│   ├── index.css                # Tailwind directives and Inter font configuration
│   └── main.tsx                 # Application DOM entry point
├── supabase/                    # Production database migrations
│   └── migrations/
│       └── 20261130000000_production_schema.sql  # 16-table schema, RLS & Storage
├── .dockerignore                # Container exclusion list
├── .env.example                 # Production environment variables template
├── .gitignore                   # Version control ignore rules
├── Dockerfile                   # Multi-stage non-root container definition
├── docker-compose.yml           # Compose specification with volume persistence
├── netlify.toml                 # Netlify deployment redirects and security headers
├── package.json                 # Project dependencies and operational scripts
├── tsconfig.json                # TypeScript compiler configuration
├── vercel.json                  # Vercel deployment rewrites and security headers
└── vite.config.ts               # Vite configuration and backend dev server plugin
```

---

## 5. Environment Setup

Copy the environment template before configuring the application:

```bash
cp .env.example .env
```

### Environment Configuration Reference

| Variable | Required | Description | Example / Default |
| :--- | :---: | :--- | :--- |
| `NODE_ENV` | Optional | Application runtime mode | `production` / `development` |
| `PORT` | Optional | Port for the HTTP server to bind | `3000` |
| `JWT_SECRET` | **Required** | Secret key for signing session tokens (32+ bytes) | `openssl rand -hex 32` |
| `PROFESSOR_PASSWORD` | **Required** | Master password for Professor authentication | User-defined secret |
| `OWNER_PASSWORD` | **Required** | Master password for Owner administrative access | User-defined secret |
| `SUPABASE_URL` | Optional | Remote Supabase project URL (Cloud mode) | `https://xyz.supabase.co` |
| `SUPABASE_ANON_KEY` | Optional | Public anonymous API key for client queries | Generated by Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | Elevated key for server-side operations | Generated by Supabase |

> **Security Note:** Never commit `.env` or paste real passwords into documentation, pull requests, or public forums.

---

## 6. Installation & Local Development

### Prerequisites
- Node.js version **20.x LTS** or **24.x**
- npm version **9.x** or higher

### Steps

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/gopis-home.git
   cd gopis-home
   ```

2. **Install project dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   The application will be live at `http://localhost:3000`.

---

## 7. Database Setup & Migrations

**Gopi's Home** supports two seamless persistence modes:

### Mode A: Self-Contained Local Persistence (Default)
No external database setup required. On application boot, the system initializes `server/data/gopis_home.db` using Node.js SQLite with the complete 16-table schema, foreign keys, and seed records.

### Mode B: Supabase Production Cloud PostgreSQL
1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in the Supabase Dashboard.
3. Paste and execute the contents of:
   `supabase/migrations/20261130000000_production_schema.sql`
4. This creates:
   - All 16 relational tables with strict foreign keys and check constraints
   - Indexes for sub-20ms queries
   - Row Level Security (RLS) policies enforcing Owner full CRUD and Professor read-only access
   - The `evidence` storage bucket with public read access and authenticated owner upload permissions (5MB cap, image MIME whitelist)
5. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in your `.env`.

---

## 8. Authentication Architecture

The application enforces password-only login on the client while executing robust identity resolution on the backend:

```mermaid
sequenceDiagram
    autonumber
    actor User as Client (Browser)
    participant Auth as Backend Auth Handler
    participant Scrypt as Salted Scrypt Verifier
    participant Token as JWT Token Issuer

    User->>Auth: POST /api/auth/login { role, password }
    Auth->>Scrypt: Hash input with provisioned salt
    Scrypt->>Auth: Verify timingSafeEqual(hash, storedHash)
    alt Password Invalid
        Auth-->>User: 401 Unauthorized ("Incorrect password")
    else Password Valid
        Auth->>Token: signToken(role, sub, jti)
        Token-->>Auth: Signed HMAC-SHA256 JWT
        Auth-->>User: 200 OK { token, user }
    end
```

- **Professor Portal:** Accessible at `/`. Authenticates against faculty identity and redirects to `/professor/dashboard`.
- **Owner Gateway:** Accessible at `/owner`. Authenticates against owner identity and redirects to `/owner/dashboard`.
- **Session Revocation:** Triggering logout calls `POST /api/auth/logout`, registering the token's unique `jti` in a server revocation blacklist.

---

## 9. Deployment Instructions

### 9.1 Deploying to Vercel
1. Push the repository to GitHub.
2. Import the project into the [Vercel Dashboard](https://vercel.com).
3. Vercel automatically detects `vercel.json` (configuring Vite build, `dist` output, and SPA rewrites).
4. In **Project Settings > Environment Variables**, add:
   - `JWT_SECRET`
   - `PROFESSOR_PASSWORD`
   - `OWNER_PASSWORD`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Click **Deploy**.

### 9.2 Deploying to Netlify
1. Import the repository into the [Netlify Dashboard](https://netlify.com).
2. Netlify reads `netlify.toml` for build commands (`npm run build`), publish directory (`dist`), and SPA redirects.
3. Configure environment variables in **Site configuration > Environment variables**.
4. Deploy site.

### 9.3 Container Deployment (Docker / AWS ECS / Cloud VM)
Build and run the production container:

```bash
# Build production Docker image
docker build -t gopis-home:latest .

# Run container with volume mount for persistent data
docker run -d \
  --name gopis_home \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -e JWT_SECRET="your_production_secret" \
  -e PROFESSOR_PASSWORD="your_professor_password" \
  -e OWNER_PASSWORD="your_owner_password" \
  -v gopis_home_data:/app/server/data \
  gopis-home:latest
```

Or deploy using Docker Compose:

```bash
docker compose up -d
```

---

## 10. Production Security Hardening

- **Zero Plaintext Credentials:** Passwords and secrets are never stored in plaintext or exposed to client JavaScript bundles.
- **Side-Channel Timing Attack Immunity:** Hash comparisons use constant-time `crypto.timingSafeEqual()`.
- **Strict Role Boundaries:** Professor role attempts to mutate notes, doubts, projects, skills, or curriculum return `403 Forbidden`.
- **SQL Injection Immunity:** 100% parameterized queries using SQLite prepared statements.
- **Cross-Site Scripting (XSS) Mitigation:** Content is auto-escaped through React JSX text rendering.
- **Upload Sanitization:** Evidence uploads are restricted to PNG/JPEG/WebP images up to 5MB with randomized hex filenames.
- **Directory Traversal Defense:** Storage static file handlers enforce path normalization and directory boundary checks.
- **HTTP Security Headers:** Configured with `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, and `Referrer-Policy`.

---

## 11. Verification & Testing

Run the automated test suites:

```bash
# Execute backend security, RBAC, persistence and query latency audit (48 checks)
node scripts/test-phase8-security-and-backend.cjs

# Execute end-to-end multi-viewport Puppeteer browser tests (25 checks)
node scripts/test-phase8-e2e-all-viewports.cjs

# Execute production build and artifact verification (64 checks)
node scripts/test-phase9-production-verify.cjs
```

---

## 12. Future Improvements & Roadmap

1. **Automated CI/CD Validation:** Integrate automated GitHub Actions to execute the 73-point verification suite on every pull request.
2. **Interactive Terminal Emulator:** Embed a containerized browser-based WebAssembly terminal (e.g., xterm.js with v86) for executing live Linux and Docker lab exercises directly in the browser.
3. **Automated GitHub Activity Sync:** Connect GitHub Webhooks to automatically log commits and pull requests from portfolio repositories into the daily activity feed.
4. **Exportable PDF Dossier:** Provide a one-click PDF portfolio export for academic advisors and technical hiring managers.

---

## 13. License

Personal project developed by Gopinath for MCA Cloud Engineering & Junior DevOps career preparation.
All rights reserved.
