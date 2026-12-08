# Her Study Space

A personal study companion for SSC CGL, UPPCS and UPSC preparation.

## Stack
- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + TypeScript
- Database: PostgreSQL (`pg`)
- Authentication: Argon2 password hashing + server-side sessions
- Validation: Zod

## Requirements
- Node.js 20+
- PostgreSQL 16+ (your PostgreSQL 18 installation is fine)

## 1. Configure PostgreSQL
Create a database and a dedicated user if you have not already:

```sql
CREATE DATABASE her_study_space;
CREATE USER her_study_user WITH PASSWORD 'choose-a-strong-password';
GRANT CONNECT ON DATABASE her_study_space TO her_study_user;
\c her_study_space
GRANT USAGE, CREATE ON SCHEMA public TO her_study_user;
```

If you already created the database and user, do not run `CREATE DATABASE` or `CREATE USER` again. If needed, change the password with:
```sql
ALTER USER her_study_user WITH PASSWORD 'your-new-password';
```

## 2. Configure the backend
```bash
cd server
cp .env.example .env
```
Edit `server/.env` and set `DATABASE_URL` to your actual database credentials. Do not share this file or commit it.

Install and start:
```bash
npm install
npm run dev
```
The backend creates the application tables automatically at startup. It listens on `http://localhost:5000`.

## 3. Configure the frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open the URL printed by Vite (normally `http://localhost:5173`).

## 4. First use
Register an account from the app. Passwords are hashed with Argon2. The app is designed for one personal user, but supports multiple separate accounts.

## Notes
- FocusLock is a browser-based focus timer. It cannot prevent someone from closing the browser, switching apps, or unlocking a device.
- Practice Zone ships with a small sample question set. Add your own questions as needed.
- For deployment, use HTTPS, a strong session secret, a managed PostgreSQL database, and configure secure cookies and allowed origins for your deployment domain.
- `server/.env` is intentionally ignored by Git.
