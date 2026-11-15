 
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

```text
src/
├── auth/                 # Authentication, JWT strategies, guards, & Google OAuth2
├── url/                  # URL management, schemas, DTOs, expiration logic, & redirection
├── common/               # Decorators (@Public, @CurrentUser), filters, and shared utilities
└── main.ts               # Application bootstrap

```
## ⚙️ Getting Started
### Prerequisites
 * Node.js (v18+ recommended)
 * MongoDB instance running locally or via Atlas
 * Redis server (e.g., running locally on port 6379)
### 1. Clone the Repository
```bash
git clone [https://github.com/your-username/url-shortener-backend.git](https://github.com/your-username/url-shortener-backend.git)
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
MONGO_URI=mongodb://localhost:27017/url-shortener
REDIS_HOST=localhost
REDIS_PORT=6379

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
FRONTEND_REDIRECT_URL=http://localhost:3000/dashboard

```
### 4. Run the Application
```bash
# Development
npm run start:dev

# Production build
npm run build
npm run start:prod

```
## 📡 API Endpoints Summary
### Authentication (/api/auth)
 * POST /signup — Register a new user
 * POST /login — Authenticate and issue HTTP-only cookies
 * POST /logout — Clear session tokens and increment token version
 * GET /google — Initiate backend-driven Google OAuth flow
 * GET /google/callback — Handle Google redirect exchange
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