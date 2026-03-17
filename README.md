# Obzen ERP

Obzen ERP is a full-stack MERN assessment project built for the Obzen Technolabs technical assignment. It supports a multi-company workflow with role-based access control for `Super Admin`, `Company Admin`, and `Employee`.

## Features

- JWT login with bcrypt password hashing
- Role-based access control
- Super Admin company management
- Company Admin employee CRUD
- Attendance tracking and monthly report
- Payroll generation with payslip PDF download
- Task assignment and employee task updates
- Lead management
- Quotation management with PDF and email support
- Invoice management with PDF and email support
- Responsive dashboard UI with charts

## Project Structure

```text
obzen-erp/
  client/   -> React + Vite + Tailwind
  server/   -> Node + Express + MongoDB
  docs/     -> schema notes
```

## Tech Stack

- Frontend: React, Vite, Tailwind CSS, Axios, React Router, Recharts
- Backend: Node.js, Express.js, MongoDB, Mongoose
- Auth: JWT, bcryptjs
- Utilities: PDFKit, Nodemailer

## Setup Instructions

### 1. Backend setup

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Fill the backend `.env` with:

- `MONGODB_URI`
- `JWT_SECRET`
- `CLIENT_URL`
- `SUPER_ADMIN_NAME`
- `SUPER_ADMIN_EMAIL`
- `SUPER_ADMIN_PASSWORD`

Optional email configuration:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`

### 2. Frontend setup

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL=http://localhost:5000/api`

## Default Login

After backend startup, the app seeds the first Super Admin from backend `.env`.

Example default:

- Email: `superadmin@obzen.com`
- Password: `Admin@123`

## Workflow Demo

1. Login as Super Admin
2. Create a company and company admin
3. Login as Company Admin
4. Add employees
5. Mark attendance
6. Generate payroll
7. Create tasks, leads, quotations, and invoices
8. Login as Employee and update task status

## API Overview

- `POST /api/auth/login`
- `GET /api/dashboard`
- `POST /api/companies`
- `GET /api/companies`
- `POST /api/employees`
- `GET /api/employees`
- `POST /api/attendance`
- `GET /api/attendance/report`
- `POST /api/payroll/generate`
- `GET /api/payroll/payslips`
- `POST /api/tasks`
- `GET /api/tasks/my`
- `POST /api/leads`
- `POST /api/quotations`
- `POST /api/invoices`

## Notes

- MongoDB Atlas credentials can be added later in backend `.env`
- Email sending works only when SMTP values are configured
- PDF download is available for payslips, quotations, and invoices
