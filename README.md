# SaaS Notes App - Multi-Tenant Note Management System

A full-stack multi-tenant SaaS application for note management with subscription-based feature gating, built with Next.js 15, MongoDB, and JWT authentication.

## 🚀 Live Demo

- **Frontend:** [Deployed on Vercel](https://your-app.vercel.app)
- **API Health Check:** [GET /api/health](https://your-app.vercel.app/api/health)

## 🏗️ Tech Stack

### Frontend
- **Next.js 15.5.3** (App Router with Turbopack)
- **React 19.1.0** with TypeScript
- **CSS Modules** for styling
- **JWT Decode** for token handling

### Backend
- **Next.js API Routes** (serverless functions)
- **MongoDB** with Mongoose ODM
- **JWT (JSON Web Tokens)** with `jose` library
- **bcryptjs** for password hashing

### Infrastructure
- **Vercel** for deployment (frontend + serverless backend)
- **MongoDB Atlas** (or local MongoDB) for database

## 🏢 Multi-Tenancy Architecture

**Approach:** Shared Schema with Tenant ID Column

We chose the shared schema approach with a `tenant` field in each document for the following reasons:

- **Cost Efficiency:** Single database reduces infrastructure costs
- **Simplified Maintenance:** Single schema to maintain and migrate
- **Resource Optimization:** Better resource utilization for smaller tenants
- **Scalability:** Easier horizontal scaling with proper indexing

### Data Isolation Strategy
- All data models include a `tenant` ObjectId field
- Middleware automatically injects tenant context from JWT
- Database queries are automatically scoped to the authenticated tenant
- Strict validation ensures no cross-tenant data access

### Supported Tenants
- **Acme Inc.** (slug: `acme`)
- **Globex Corporation** (slug: `globex`)

## 🔐 Authentication & Authorization

### JWT-Based Authentication
- Stateless authentication using JWT tokens
- Tokens include `userId`, `role`, and `tenantId`
- 1-hour token expiration
- Middleware validates tokens on protected routes

### Role-Based Access Control

#### Admin Role
- ✅ Create, view, edit, delete notes
- ✅ Invite users (future feature)
- ✅ Upgrade tenant subscriptions
- ✅ Access all tenant management features

#### Member Role
- ✅ Create, view, edit, delete notes
- ❌ Cannot invite users
- ❌ Cannot upgrade subscriptions

### Predefined Test Accounts

All accounts use password: `password`

| Email | Role | Tenant | Access Level |
|-------|------|--------|--------------|
| `admin@acme.test` | Admin | Acme | Full access + tenant management |
| `user@acme.test` | Member | Acme | Notes CRUD only |
| `admin@globex.test` | Admin | Globex | Full access + tenant management |
| `user@globex.test` | Member | Globex | Notes CRUD only |

## 💰 Subscription & Feature Gating

### Plan Types

#### Free Plan
- ✅ Up to 3 notes maximum
- ✅ Basic CRUD operations
- ⚠️ Note creation blocked after limit reached

#### Pro Plan  
- ✅ Unlimited notes
- ✅ All features unlocked
- ✅ Priority support (future)

### Upgrade Process
- **Endpoint:** `POST /api/tenants/:slug/upgrade`
- **Access:** Admin role only
- **Effect:** Immediate limit removal
- **Response:** Instant plan change confirmation

## 📝 API Documentation

### Base URL
- Development: `http://localhost:3000/api`
- Production: `https://your-app.vercel.app/api`

### Authentication Header
```
Authorization: Bearer <jwt_token>
```

### Endpoints

#### Health Check
```http
GET /api/health
```
**Response:** `{ "status": "ok" }`

#### Authentication
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@acme.test",
  "password": "password"
}
```

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@acme.test", 
  "password": "password"
}
```

#### Notes CRUD (Tenant Isolated)

**Create Note**
```http
POST /api/notes
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "My note content"
}
```

**List Notes**
```http
GET /api/notes
Authorization: Bearer <token>
```

**Get Single Note**
```http
GET /api/notes/:id
Authorization: Bearer <token>
```

**Update Note**
```http
PUT /api/notes/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "Updated content"
}
```

**Delete Note**
```http
DELETE /api/notes/:id
Authorization: Bearer <token>
```

#### Tenant Management

**Upgrade Subscription** (Admin Only)
```http
POST /api/tenants/:slug/upgrade
Authorization: Bearer <admin_token>
```

## 🎨 Frontend Features

### Pages
- **Login/Register:** Toggle-based authentication form
- **Dashboard:** Note management with CRUD operations
- **Upgrade Prompt:** Displayed when Free plan limit reached

### Key Features
- ✅ Responsive design with CSS Modules
- ✅ JWT token management in localStorage
- ✅ Real-time plan limit enforcement
- ✅ Role-based UI (Admin sees upgrade button)
- ✅ Error handling and loading states

### User Experience
1. **Login:** Use predefined test accounts
2. **Dashboard:** View existing notes for your tenant
3. **Create Notes:** Add new notes (subject to plan limits)
4. **Plan Limits:** Free users see upgrade prompt after 3 notes
5. **Upgrade:** Admins can upgrade to Pro plan instantly

## 🛡️ Security Features

### Data Protection
- **Tenant Isolation:** Automatic query scoping
- **JWT Validation:** All protected routes verified
- **Password Hashing:** bcrypt with salt rounds
- **CORS Enabled:** Secure cross-origin requests

### Middleware Protection
- Routes `/api/notes/*` and `/api/tenants/*` are protected
- Invalid/missing tokens return 401 Unauthorized
- Tenant context automatically injected from JWT

## 🚀 Deployment

### Prerequisites
- Node.js 18+ 
- MongoDB database
- Vercel account

### Environment Variables
```bash
# .env.local
MONGO_URI=mongodb://localhost:27017/saas-notes
JWT_SECRET=your-super-secret-jwt-key
```

### Local Development
```bash
# Clone repository
git clone <repo-url>
cd saas-notes-app

# Install dependencies
npm install

# Seed database with test data
node app/api/seed.js

# Start development server
npm run dev
```

### Vercel Deployment
```bash
# Deploy to Vercel
vercel --prod

# Configure environment variables in Vercel dashboard
# MONGO_URI=<your-mongodb-atlas-connection-string>
# JWT_SECRET=<your-production-jwt-secret>
```

## 🧪 Testing Requirements Compliance

### ✅ 1. Multi-Tenancy
- [x] Support for Acme and Globex tenants
- [x] Strict data isolation with tenant ID column approach
- [x] Shared schema architecture documented

### ✅ 2. Authentication & Authorization  
- [x] JWT-based authentication implemented
- [x] Admin and Member roles with proper restrictions
- [x] All 4 mandatory test accounts created with password `password`

### ✅ 3. Subscription Feature Gating
- [x] Free plan limited to 3 notes maximum
- [x] Pro plan with unlimited notes
- [x] Admin-only upgrade endpoint: `POST /api/tenants/:slug/upgrade`
- [x] Immediate limit removal after upgrade

### ✅ 4. Notes API (CRUD)
- [x] `POST /api/notes` - Create note with tenant isolation
- [x] `GET /api/notes` - List tenant notes with role enforcement
- [x] `GET /api/notes/:id` - Retrieve specific note
- [x] `PUT /api/notes/:id` - Update note
- [x] `DELETE /api/notes/:id` - Delete note

### ✅ 5. Deployment
- [x] Backend and frontend hosted on Vercel
- [x] CORS enabled for automated script access
- [x] Health endpoint: `GET /api/health` returns `{"status": "ok"}`

### ✅ 6. Frontend
- [x] Minimal frontend hosted on Vercel
- [x] Login support for all predefined accounts
- [x] Notes listing, creation, and deletion
- [x] "Upgrade to Pro" prompt for Free plan limit

## 📊 Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  email: String (unique),
  password: String (hashed),
  role: String (enum: 'ADMIN', 'MEMBER'),
  tenant: ObjectId (ref: 'Tenant')
}
```

### Tenants Collection
```javascript
{
  _id: ObjectId,
  name: String,
  slug: String (unique),
  plan: String (enum: 'FREE', 'PRO')
}
```

### Notes Collection
```javascript
{
  _id: ObjectId,
  content: String,
  createdAt: Date,
  tenant: ObjectId (ref: 'Tenant')
}
```

## 🔧 API Response Examples

### Successful Login
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Notes List
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "content": "My first note",
    "createdAt": "2025-09-19T10:30:00.000Z",
    "tenant": "507f1f77bcf86cd799439012"
  }
]
```

### Plan Limit Error
```json
{
  "error": "Free plan limit reached"
}
```

### Unauthorized Access
```json
{
  "error": "Unauthorized"
}
```

## 🏃‍♂️ Quick Start Guide

1. **Setup Database:** Ensure MongoDB is running
2. **Install Dependencies:** `npm install`
3. **Seed Data:** `node app/api/seed.js`
4. **Start Server:** `npm run dev`
5. **Test Login:** Use `admin@acme.test` / `password`
6. **Create Notes:** Test CRUD operations
7. **Test Limits:** Create 4 notes as Free user
8. **Upgrade:** Use Admin account to upgrade tenant

## 📞 Support

For issues or questions regarding the automated test validation, please refer to the API documentation above or check the health endpoint for system status.

---

**Built with ❤️ for scalable multi-tenant SaaS applications**
