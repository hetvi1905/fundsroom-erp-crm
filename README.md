# Fundsroom Mini ERP + CRM

A full-stack Mini ERP and CRM Operations Portal built with Node.js, Express, Prisma, SQLite/PostgreSQL, React, and Vite.

## 🚀 Features
- **Role-based Authentication** (JWT)
- **Customer CRM** (Manage customers, leads, business contacts)
- **Product & Inventory** (Manage stock, minimum stock alerts, track stock movements)
- **Sales Challans** (Create orders, dynamic stock deduction, draft/confirmed status)

## 📁 Architecture
- `backend/`: Express.js + Prisma ORM. Uses SQLite by default for easy local development, but is fully compatible with PostgreSQL.
- `frontend/`: React + Vite + TypeScript. Uses rich Vanilla CSS for styling (glassmorphism, vibrant accents, dark mode support).
- `postman/`: Contains the Postman collection to test APIs.

## 🛠 Setup & Run Locally

### 1. Database Setup
The backend uses **Prisma** with a SQLite local database so you can test it immediately without setting up PostgreSQL.
If you wish to use PostgreSQL (as per requirements), you can simply:
1. Open `backend/src/prismaClient.ts` and change `PrismaLibSql` adapter logic back to standard `PrismaClient`.
2. Change `provider = "sqlite"` to `"postgresql"` in `schema.prisma`.
3. Update `.env` with your PostgreSQL `DATABASE_URL`.

### 2. Backend Setup
```bash
cd backend
npm install
# The SQLite database is already migrated and seeded.
# To start the server:
npm run dev
```
The server will run on `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The React app will run on `http://localhost:5173`.

## 🔐 Test Login Credentials
- **Admin**: `admin` / `admin123`
- **Sales**: `sales` / `sales123`

## 🌐 Deployment Expectations
To deploy this project to free hosting platforms (Bonus):
1. **Frontend (Vercel/Netlify)**: Connect your GitHub repository to Vercel. Set the Build Command to `npm run build` and Publish Directory to `dist`. Set the environment variable `VITE_API_URL` to your backend URL (if configured in Vite).
2. **Backend (Render/Railway)**: Connect the GitHub repo. Set Root Directory to `backend`. Build command: `npm install && npx prisma generate`. Start command: `npm start`. Add `DATABASE_URL` and `JWT_SECRET` as Environment Variables.
3. **Database**: Use Supabase or Neon to host the PostgreSQL database, and set the provided Connection String in your Backend environment variables.

## 📝 Assumptions / Limitations
- Prisma uses a SQLite adapter by default in this repository to ensure the examiner can run it instantly without Docker or Postgres installation. The schema is fully compatible with Postgres.
- The invoice PDF export is omitted for simplicity in this submission.
