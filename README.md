# ClassRescue — AI-Powered Smart College Timetable Management System

Built for **Rajarshi Shahu College of Engineering, Pune**.

## Project Structure
- `client/` — React + TypeScript + Vite + Tailwind CSS + Framer Motion frontend (includes official JSPM logo and ClassRescue branding)
- `server/` — Node.js + Express backend with built-in `node:sqlite` database, `scrypt` + JWT auth, and the AI Rescue disruption engine
- `package.json` — Root workspace scripts (`dev`, `build`, `start`)

## Prerequisites
- **Node.js 22.14+ / 24+ / 26+** (uses built-in `node:sqlite`)
- **npm**

## Setup & Running Locally
1. **Configure environment variables (optional):**
   Copy `.env.example` to `.env` and set `PORT` and `JWT_SECRET`.

2. **Install all dependencies:**
   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```

3. **Run in Development Mode (Frontend + Backend together):**
   ```bash
   npm run dev
   ```
   - Frontend (Vite): `http://localhost:5173` (proxies `/api` to `http://localhost:5000`)
   - Backend (Express): `http://localhost:5000`

   Or run them in two separate terminals:
   ```bash
   # Terminal 1 (Backend)
   npm --prefix server run dev

   # Terminal 2 (Frontend)
   npm --prefix client run dev
   ```

4. **Run in Production Mode:**
   ```bash
   npm run build
   npm start
   ```
   Open `http://localhost:5000` in your browser.

## Seeded Demo Credentials
| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Coordinator** | Ananya Kulkarni | `ananya.kulkarni@rscoe.edu.in` | `Rescue@2026` |
| **Faculty** | Prof. Suresh Patil | `suresh.patil@rscoe.edu.in` | `Faculty@2026` |
| **Student (Div A)** | Aditya Kadam | `aditya.kadam@rscoe.edu.in` | `Student@2026` |
