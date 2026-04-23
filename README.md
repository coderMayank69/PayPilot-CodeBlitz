<div align="center">

<h1>⚡ PayPilot</h1>
<p><strong>Autonomous Invoice Copilot — Invoice smarter. Get paid faster.</strong></p>

<p>
  <a href="https://v0-invoice-copilot-zeta.vercel.app/"><img src="https://img.shields.io/badge/Live%20Demo-Vercel-black?style=for-the-badge&logo=vercel" alt="Live Demo" /></a>
  <a href="https://github.com/coderMayank69/PayPilot-CodeBlitz"><img src="https://img.shields.io/badge/GitHub-Repo-181717?style=for-the-badge&logo=github" alt="GitHub Repo" /></a>
  <img src="https://img.shields.io/badge/TypeScript-96.9%25-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="MIT License" />
</p>

<p>Simple invoice management with AI-powered reminders.<br/>Built for small businesses who want to focus on work — not chasing payments.</p>

</div>

---

## 🌐 Live Demo

**→ [https://v0-invoice-copilot-zeta.vercel.app/](https://v0-invoice-copilot-zeta.vercel.app/)**

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Architecture](#-architecture)
- [API Reference](#-api-reference)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Scripts](#-scripts)
- [Contributing](#-contributing)

---

## 🚀 Overview

PayPilot is a full-stack SaaS platform designed to automate invoicing and payment collection for small businesses and freelancers. It combines a robust REST API backend with a modern Next.js frontend dashboard, integrated with **Razorpay** for payments and an AI layer for smart payment reminders.

**How it works:**

1. **Create** — Build professional invoices in seconds using smart templates
2. **Send** — Share via shareable link; clients pay directly with Razorpay
3. **Track** — AI monitors payment status and sends timely reminders

---

## ✨ Features

### Core
- 🔐 **JWT Authentication** — Secure signup/login with access & refresh tokens
- 👥 **Client Management** — Full CRUD with per-client statistics
- 🧾 **Invoice Management** — Create invoices with line items, tax, and discounts
- 💳 **Razorpay Payments** — Integrated payment gateway for seamless collection
- 🤖 **AI Reminders** — Automated payment reminders (OpenAI-powered)
- 📊 **Dashboard & Analytics** — Revenue metrics, cashflow forecasts, client performance
- ⚠️ **Risk Scoring Engine** — Assess payment risk per client
- 📅 **Activity Timeline** — Full event tracking across invoices and clients

### Developer Experience
- 📝 Full **TypeScript** across frontend and backend
- 🔄 Shared types and utilities in a dedicated `shared/` package
- ✅ Input validation via `express-validator`
- 📦 Monorepo-style project layout

---

## 🛠 Tech Stack

### Frontend (`/app`)
| Technology | Purpose |
|---|---|
| **Next.js 14** | React framework with App Router |
| **TypeScript** | Type safety |
| **Tailwind CSS** | Utility-first styling |
| **Zustand** | Global state management |
| **Recharts** | Dashboard charts & analytics |
| **React Hook Form + Zod** | Form handling & validation |
| **Framer Motion** | UI animations |
| **Lucide React** | Icon library |

### Backend (`/backend`)
| Technology | Purpose |
|---|---|
| **Express.js** | REST API server |
| **TypeScript** | Type safety |
| **MongoDB + Mongoose** | Database & ODM |
| **JWT (jsonwebtoken)** | Authentication |
| **bcryptjs** | Password hashing |
| **Razorpay** | Payment gateway |
| **express-validator** | Request validation |
| **OpenAI API** | AI-powered reminders |
| **Nodemailer (SMTP)** | Email notifications |

### Landing Page (`/landing`)
| Technology | Purpose |
|---|---|
| **Next.js** | Framework |
| **Framer Motion** | Animations |
| **Spline** | 3D interactive elements |

---

## 📁 Project Structure

```
PayPilot/
├── app/                          # Next.js Dashboard App
│   └── src/
│       ├── app/                  # Next.js App Router
│       ├── components/           # Reusable UI components
│       ├── pages/
│       │   ├── auth/             # Login & Signup
│       │   ├── dashboard/        # Main dashboard
│       │   ├── clients/          # Client management
│       │   ├── invoices/         # Invoice management
│       │   └── invoice/          # Public invoice view
│       ├── store/                # Zustand state stores
│       ├── api/                  # API client layer
│       ├── hooks/                # Custom React hooks
│       ├── types/                # Frontend type definitions
│       └── utils/                # Helper utilities
│
├── backend/                      # Express.js REST API
│   └── src/
│       ├── config/               # DB & app configuration
│       ├── models/               # Mongoose schemas
│       │   ├── User.ts
│       │   ├── Client.ts
│       │   ├── Invoice.ts
│       │   ├── RiskScore.ts
│       │   └── TimelineEvent.ts
│       ├── services/             # Business logic layer
│       │   ├── AuthService.ts
│       │   ├── ClientService.ts
│       │   ├── InvoiceService.ts
│       │   └── DashboardService.ts
│       ├── controllers/          # Request handlers
│       ├── routes/               # API route definitions
│       ├── middleware/           # Auth, error, validation
│       ├── utils/                # Helper functions
│       └── index.ts              # Server entry point
│
├── shared/                       # Shared types & utilities
│   ├── types/                    # Shared TypeScript interfaces
│   ├── constants/                # Shared constants & enums
│   └── utils/                    # Shared utility functions
│
└── landing/                      # Marketing Landing Page
    └── src/
```

---

## 🏗 Architecture

```
┌──────────────────────────────────────────────────┐
│                   Client Layer                   │
│  Landing Page (Next.js) │ Dashboard App (Next.js)│
└──────────────┬───────────────────────────────────┘
               │ REST API (Axios)
               ▼
┌──────────────────────────────────────────────────┐
│            Backend (Express.js + TypeScript)     │
│  Auth → JWT Middleware → Controllers → Services  │
└──────────┬───────────────────────┬───────────────┘
           │                       │
           ▼                       ▼
┌────────────────────┐   ┌─────────────────────────┐
│  MongoDB (Mongoose)│   │  Third-Party Services   │
│  - Users           │   │  - Razorpay (Payments)  │
│  - Clients         │   │  - OpenAI (Reminders)   │
│  - Invoices        │   │  - SMTP (Emails)        │
│  - RiskScores      │   └─────────────────────────┘
│  - TimelineEvents  │
└────────────────────┘
```

---

## 📡 API Reference

All endpoints are prefixed with `/api`.

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/signup` | Create a new account |
| `POST` | `/api/auth/login` | Login and get tokens |
| `GET` | `/api/auth/profile` | Get current user profile |
| `PUT` | `/api/auth/profile` | Update profile |

### Clients
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/clients` | Create a client |
| `GET` | `/api/clients` | List all clients (paginated) |
| `GET` | `/api/clients/:id` | Get a specific client |
| `PUT` | `/api/clients/:id` | Update a client |
| `DELETE` | `/api/clients/:id` | Delete a client |

### Invoices
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/invoices` | Create an invoice |
| `GET` | `/api/invoices` | List invoices (filterable by status) |
| `GET` | `/api/invoices/:id` | Get a specific invoice |
| `PUT` | `/api/invoices/:id` | Update an invoice |
| `POST` | `/api/invoices/:id/send` | Send invoice to client |
| `POST` | `/api/invoices/:id/payment` | Record a payment |
| `POST` | `/api/invoices/:id/reminder` | Trigger a payment reminder |
| `GET` | `/api/invoices/status/overdue` | Get all overdue invoices |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard/metrics` | Revenue, paid, overdue stats |
| `GET` | `/api/dashboard/activity` | Recent activity timeline |
| `GET` | `/api/dashboard/forecast` | Cashflow forecast |
| `GET` | `/api/dashboard/clients/performance` | Per-client performance |

---

## 🏁 Getting Started

### Prerequisites

- **Node.js** v18+
- **MongoDB** (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- **Razorpay account** — [Create one here](https://razorpay.com/)
- (Optional) **OpenAI API Key** — for AI reminders
- (Optional) **SMTP credentials** — for email notifications

---

### 1. Clone the Repository

```bash
git clone https://github.com/coderMayank69/PayPilot-CodeBlitz.git
cd PayPilot-CodeBlitz/PayPilot-CodeBlitz
```

---

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your credentials (see Environment Variables section)

# Start MongoDB (if running locally)
mongod

# Seed the database with sample data (optional)
npm run seed

# Start the development server
npm run dev
```

> The backend API will be available at **`http://localhost:5000`**

---

### 3. Frontend (Dashboard) Setup

```bash
cd app

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:5000

# Start the development server
npm run dev
```

> The dashboard will be available at **`http://localhost:3000`**

---

### 4. Landing Page Setup

```bash
cd landing

# Install dependencies
npm install

# Start the development server
npm run dev
```

> The landing page will be available at **`http://localhost:3001`**

---

## 🔐 Environment Variables

### Backend (`.env`)

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/paypilot

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRY=24h
REFRESH_TOKEN_SECRET=your-super-secret-refresh-key
REFRESH_TOKEN_EXPIRY=7d

# CORS
CORS_ORIGIN=http://localhost:3000

# Razorpay
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your-razorpay-key-secret

# OpenAI (optional – for AI reminders)
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-4o-mini

# Email / SMTP (optional – for email reminders)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password

# URLs
FRONTEND_URL=http://localhost:3000
LANDING_URL=http://localhost:3001
```

### Frontend App (`.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

---

## 📜 Scripts

### Backend
| Command | Description |
|---|---|
| `npm run dev` | Start development server with `ts-node` |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled production build |
| `npm run seed` | Seed the database with test data |
| `npm run lint` | Run ESLint |
| `npm test` | Run Jest tests |

### Frontend App
| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm start` | Start production server |
| `npm run lint` | Run Next.js lint |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'feat: add your feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License**.

---

<div align="center">
  <p>Built with ❤️ by <a href="https://github.com/coderMayank69">Mayank Singh</a></p>
  <p>
    <a href="https://v0-invoice-copilot-zeta.vercel.app/">🌐 Live Demo</a> •
    <a href="https://github.com/coderMayank69/PayPilot-CodeBlitz">⭐ Star on GitHub</a>
  </p>
</div>
