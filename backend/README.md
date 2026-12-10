 
# README.md
```markdown
# 🚀 Enterprise URL Shortener Backend

A robust, feature-rich URL shortener service built with **NestJS**, **MongoDB (Mongoose)**, and **Redis**. Designed with a modular, event-driven microservices architecture that handles secure authentication, custom alias validations, expiration rules, and deep telemetry analytics (GeoIP & User-Agent parsing).

---

## ✨ Key Features

### 🔐 Authentication & Security
* **Dual-Token Strategy:** Access tokens (15m) and Refresh tokens (7d) securely stored in HTTP-only cookies.
* **Token Versioning:** Revoke all sessions globally or trigger security alerts upon token reuse.
* **Backend-Driven Google OAuth2:** Seamless social login and account linking via Google authorization code flow.
* **Global Guards & Decorators:** Built with global authentication guards, utilizing `@Public()` for open routes and `@CurrentUser()` for scoped context.

### 🔗 Advanced URL Management
* **Custom Aliases:** Users can specify custom short codes with strict validations:
  * Length bounds (3–30 characters) and safe character sets (`/^[a-zA-Z0-9-_]+$/`).
  * Reserved word protection preventing path collisions with system routes (`admin`, `api`, `login`, `auth`, etc.).
  * Real-time uniqueness and availability checks.
* **Flexible Link Expiration:** Support for absolute expiration dates (`expiresAt`), relative hours (`expiresInHours`), or days (`expiresInDays`).
* **Public Redirection:** Fast lookup and tracking for public short links with automatic expiration handling (HTTP 410 Gone).

### 📊 Rich Click Telemetry & Microservices
* **Asynchronous Event Publishing:** Publishes domain events (`url.created`, `url.clicked`, `url.updated`) to downstream notification and analytics microservices.
* **GeoIP Tracking:** Resolves visitor IP addresses locally via `geoip-lite` to capture Country, State, and City data.
* **Device & Browser Intelligence:** Extracts detailed User-Agent insights (Browser, Operating System, Device Type) using `ua-parser-js`.
* **Referrer Tracking:** Captures traffic sources (social platforms, direct access, search engines).

---

## 🛠️ Tech Stack

* **Framework:** [NestJS](https://nestjs.com/) (Node.js)
* **Database:** MongoDB & Mongoose
* **Caching / Token Store:** Redis (Local / Termux compatible)
* **Auth & Security:** `google-auth-library`, `bcrypt`, `cookie-parser`
* **Telemetry & Parsing:** `geoip-lite`, `ua-parser-js`

---
## 📁 Project Architecture

This repository is structured under `apps/` with separate NestJS services for URL shortening, notifications, and analytics[span_6](start_span)[span_6](end_span)[span_7](start_span)[span_7](end_span)[span_8](start_span)[span_8](end_span):

```text
apps/
├── analytics/                      # Click & usage analytics service
├── notification/                   # Event-driven notification service
│   └── src/
│       ├── email/                  # Email controller, module, & service
│       ├── lib/
│       │   ├── email/              # Email config, templates, & email helpers
│       │   └── interfaces/         # Email event, send-email, & user interfaces
│       ├── rabbitMQ/               # RabbitMQ consumer/publisher integration
│       ├── schemas/                # Notification database schemas
│       ├── notification.controller.ts
│       ├── notification.module.ts
│       └── main.ts                 # Notification service bootstrap
└── url-service/                    # Core URL shortener & auth service
    └── src/
        ├── auth/                   # Auth controller/service, Google auth, & token/Redis rotation
        ├── decorators/             # Custom decorators (e.g., @Public, @CurrentUser)
        ├── dto/                    # Shared or module DTOs
        ├── guards/                 # Route guards (e.g., JWT auth guard)
        ├── lib/                    # Shared helper utilities
        ├── middleware/             # Express/NestJS middleware (e.g., cookie parsing)
        ├── rabbitMQ/               # RabbitMQ event publisher
        ├── redis/                  # Redis client module & token storage
        ├── schemas/                # Mongoose schemas (URL & User)
        ├── types/                  # Custom TypeScript types
        ├── url/
        │   ├── dto/                # Create, login, signup, & update URL DTOs
        │   ├── url.controller.ts
        │   ├── url.module.ts
        │   └── url.service.ts
        ├── app.controller.ts
        ├── app.module.ts
        ├── app.service.ts
        └── main.ts                 # URL service bootstrap

## ⚙️ Getting Started
### Prerequisites
 * Node.js (v18+ recommended)
 * MongoDB instance running locally or via Atlas
 * RabbitMQ servee running locally or cloud
 * Resend for send email notifications
 * Redis server (e.g., running locally on port 6379)
### 1. Clone the Repository
```bash
git clone [https://github.com/your-username/url-shortener.git](https://github.com/your-username/url-shortener.git)
cd url-shortener-backend

```
### 2. Install Dependencies
```bash
npm install

```
### 3. Configure Environment Variables
Create a .env file in the root directory and populate it with your configuration:
```env
PORT=3000

URL_URI=
NOTIFICATIONDB_URI=

REDIS_URL=

RABBITMQ_URL=

JWT_ACCESS_SECRET=

JWT_REFRESH_SECRET=

NODE_ENV=

GOOGLE_CLIENT_ID

GOOGLE_CLIENT_SECRET

GOOGLE_REDIRECT_URI

RESEND_API_KEY=
```
### 4. Run the Application
```bash
# Development
#start url service
npm run dev

#start notification service
npm run dev:n

# Production build
npm run build

#build url service 
npm run start:prod

#build notification service
npm run start:prod:n

```
## 📡 API Endpoints Summary
### Authentication (/api/auth)
 * POST /signup — Register a new user
 * POST /login — Authenticate and issue HTTP-only cookies
 * POST /logout — Clear session tokens and increment token version
 * POST /verify — Verify user, Authenticate and issue HTTP-only cookies
 * POST /resend-email — Resend verification email
### URL Management (/api/urls)
 * POST / — Create a new short URL (supports customAlias, expiresInDays, etc.) *(Protected)*
 * GET / — Retrieve all URLs belonging to the authenticated user *(Protected)*
 * PATCH /:id — Update/edit an existing URL record *(Protected)*
 * GET /check/:alias — Check if a custom alias is available and valid *(Protected/Public)*
 * GET /:shortCode — Public redirection route capturing rich click telemetry *(Public)*
## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.
## 📝 License
This project is MIT licensed.
```

```