# 🕌 SIAmanah – Fundraising Platform (Backend)

A robust, production-ready REST API for SIAmanah fundraising platform built with Node.js, Express, and TypeScript. This project implements a modular architecture designed for high scalability and secure financial transactions.

## 🚀 Tech Stack

- **Runtime**: Node.js (v20+)
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Prisma (Modular Schema)
- **Database**: PostgreSQL
- **Security**: JWT (Access + Refresh Tokens), Bcrypt, Helmet
- **Validation**: Zod
- **External Services**:
  - **Payment**: Midtrans Gateway
  - **Email**: Brevo (SMTP/Transactional)
  - **Auth**: Firebase Admin (Google OAuth)
  - **Storage**: Cloudinary

## 🏗 Architecture Overview

The project follows a **Modular Monolith** architecture with a clear separation of concerns:
**Controller → Service → Repository → Database**

- **Modular Features**: Each domain (auth, campaign, donation, etc.) is encapsulated in `src/modules`.
- **RBAC & Permissions**: Granular access control via `permission.middleware.ts` and centralized `config/permissions.ts`.
- **Modular Prisma**: Schema is split into multiple files for better maintainability.

## 👥 User Roles

| Role           | Description                                                     |
| -------------- | --------------------------------------------------------------- |
| **Donor**      | Can explore campaigns and make donations (Guest/Authenticated). |
| **Fundraiser** | Can create and manage their own fundraising campaigns.          |
| **Admin**      | Review and approve/reject pending campaigns.                    |
| **Superadmin** | Full access to system configurations and user management.       |

## 📂 Folder Structure

```text
fundraising-be/
├── prisma/                 # Database schema (modular) and migrations
├── src/
│   ├── config/             # App configs, permissions, and service keys
│   ├── middlewares/        # Auth, RBAC, Permission, and Error handlers
│   ├── modules/            # domain-driven modules
│   │   ├── auth/           # Login, Register, Google OAuth, OTP
│   │   ├── campaign/       # Campaign CRUD & Admin Approval
│   │   ├── donation/       # Donation records and User History
│   │   ├── payment/        # Midtrans Integration & Webhooks
│   │   ├── profile/        # User Profile & Avatar management
│   │   └── public/         # Public-facing stats and info
│   ├── utils/              # Standardized API Error & Helpers
│   ├── app.ts              # Express setup
│   └── server.ts           # Entry point
```

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and fill in:

```env
PORT=3000
DATABASE_URL="postgresql://..."
JWT_SECRET="your_secret"
JWT_REFRESH_SECRET="your_refresh_secret"
MIDTRANS_SERVER_KEY="your_key"
FRONTEND_URL="http://localhost:5173"
```

## 🏃 Getting Started

1. **Install dependencies**: `npm install`
2. **Setup Database**: `npx prisma migrate dev`
3. **Run Development**: `npm run dev`
4. **Build Production**: `npm run build && npm start`

## 🔐 API Endpoints (Sample)

| Method | Endpoint                         | Access             |
| ------ | -------------------------------- | ------------------ |
| POST   | `/api/v1/auth/login`             | Public             |
| GET    | `/api/v1/campaigns`              | Public             |
| POST   | `/api/v1/campaigns`              | Fundraiser / Admin |
| PATCH  | `/api/v1/campaigns/:id/approve`  | Admin              |
| GET    | `/api/v1/donations/my-donations` | Authenticated      |

## 🛡 Security & Scalability

- **Security**: Rate limiting, JWT expiration strategy, and input sanitization.
- **Scalability**: Indexed database fields for high-traffic tables (donations, campaigns).
- **Maintenance**: Automated seeding and clear modular boundaries.

## 📄 License

Distributed under the MIT License.
