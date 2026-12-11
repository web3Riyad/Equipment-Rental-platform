# EquipRent — Equipment Rental Marketplace

**EquipRent** is a full-stack equipment rental platform that connects equipment owners with customers who need reliable gear for construction, photography, transportation, agriculture, electronics, and event production. Owners can list and manage their inventory, customers can search, book, and pay securely via Stripe, and admins can moderate listings and monitor platform analytics.

---

## Live Links & Repositories

| Resource             | URL                                                       |
| :------------------- | :-------------------------------------------------------- |
| **Live Frontend**    | `https://equipment-rental-management-fronten.vercel.app/` |
| **Live Backend API** | `https://equipment-rental-management-backend.vercel.app/` |

---

## What This Platform Does

- **For Customers (Renters):**
  - Browse featured equipment and explore the full catalog with **server-side search** (by name, location, or category), **multi-criteria filtering** (category, rental type, price range, availability), **sorting**, and **pagination**.
  - View detailed equipment specifications, owner info, and rental terms on private equipment detail pages.
  - Save items to **Favorites**, book equipment with automatic duration-based price calculation and availability checks, and pay securely using **Stripe Checkout**.
  - Track active, pending, and completed rentals in the **Customer Dashboard** (including **Pay Now** or **Cancel** actions for pending bookings) and update personal profile details.

- **For Equipment Owners:**
  - Add new equipment listings (with **imgbb** image upload or direct image URLs), edit or delete existing listings, and monitor incoming customer bookings.
  - Track business performance in the **Owner Dashboard** with live analytics (total listed equipment, completed rentals, total earnings, monthly earnings, and a 6-month earnings chart).

- **For Administrators:**
  - Monitor platform-wide metrics in the **Admin Dashboard** (total users, total equipment, total bookings, pending approvals, completed rentals, total revenue, and monthly booking statistics).
  - Approve, reject, update, or delete equipment listings, manage user roles (`Customer`, `Owner`, `Admin`), and monitor all platform rentals.

- **Automated Background Workflows:**
  - **Cron Job (`node-cron`):** Automatically checks expired active bookings, marks them as `Completed`, and restores equipment `availableQuantity`.
  - **Email Notifications (`nodemailer`):** Sends automated completion emails to both the Renter and Equipment Owner when a rental booking completes.
  - **Theme Support:** Light and Dark mode toggle persisted in `localStorage`.

---

## Tech Stack & NPM Packages

### Frontend (`equipment-rental-frontend`)

- **Framework:** Next.js (`16.5.1`, App Router), React (`19.3.1`), TypeScript
- **Styling & Animation:** Tailwind CSS (`^4.3.3`), DaisyUI (`^5.8.3`), Framer Motion
- **Authentication:** BetterAuth (`^1.7.30`), `@better-auth/mongo-adapter`, `mongodb`

### Backend (`rental-backend`)

- **Runtime & Framework:** Node.js, Express (`^5.3.0`), MongoDB Driver (`^7.10.0`)
- **Security & Auth:** `jsonwebtoken`, custom Express middlewares (`verifyToken`, `verifyRenter`, `verifyOwner`, `verifyAdmin`)
- **Payments, Scheduling & Email:** `stripe`, `node-cron`, `nodemailer`, `dotenv`

---

## Getting Started (Run Locally)

### Prerequisites

- **Node.js** `v18+` (or `v20+` recommended)
- **MongoDB Atlas** cluster (or local MongoDB URI)
- **Stripe** account (Test Mode secret key)
- **Google OAuth** credentials (for Google social login)

---

### 1. Clone the Repository

```bash
git clone <repo-url>
cd project
```

---

### 2. Backend Setup (`rental-backend`)

```bash
cd rental-backend
npm install
```

Create a `.env` file inside `rental-backend/.env` and add the following variables:

```env
# MongoDB Atlas Credentials
MONGODB_USER=mongodb_username
MONGODB_PASS=mongodb_password

# Stripe Secret Key (from Stripe Dashboard -> Developers -> API keys in Test Mode)
STRIPE_SECRET_KEY=sk_test__stripe_secret_key

# JWT Signing Secret (generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
JWT_SECRET=_64_char_hex_secret

# Optional Server & CORS Configuration
PORT=5000
CLIENT_URL=http://localhost:3000

# Optional Email Notifications (Gmail App Password or SMTP)
SMTP_USER=_email@gmail.com
SMTP_PASS=_16_char_app_password
```

Start the backend server:

```bash
nodemon index.js
# or
node index.js
```

The API server will run at `http://localhost:5000`.

---

### 3. Frontend Setup (`equipment-rental-frontend`)

Open a new terminal window:

```bash
cd equipment-rental-frontend
npm install
```

Create a `.env` file inside `equipment-rental-frontend/.env` and add the following variables:

```env
# MongoDB Connection String (for BetterAuth MongoDB Adapter)
MONGO_URL=mongodb+srv://_username:_password@cluster0.example.mongodb.net/

# BetterAuth Configuration
BETTER_AUTH_SECRET=_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000

# Google OAuth Credentials (for Continue with Google)
GOOGLE_CLIENT_ID=_google_client_id
GOOGLE_CLIENT_SECRET=_google_client_secret

# Optional Public Keys
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_IMGBB_API_KEY=_imgbb_api_key
```

Start the frontend development server:

```bash
npm run dev
```

Open `http://localhost:3000` in browser.

---

## API Overview

| Access Level      | Method & Endpoint                            | Description                                   |
| :---------------- | :------------------------------------------- | :-------------------------------------------- |
| **Public**        | `GET /api/equipment/featured`                | Fetch 6 approved featured equipment items     |
| **Public**        | `GET /api/equipment`                         | Server-side search, filter, sort & pagination |
| **Public**        | `POST /api/auth/jwt`                         | Issue JWT token for authenticated user        |
| **Authenticated** | `GET /api/equipment/:id`                     | Fetch single equipment details                |
| **Authenticated** | `POST /api/equipment/:id/check-availability` | Validate stock & calculate rental amount      |
| **Authenticated** | `GET / POST / DELETE /api/favorites`         | Manage user's favorite equipment              |
| **Renter**        | `POST / GET / DELETE /api/bookings`          | Create, view (paginated), and cancel rentals  |
| **Renter**        | `POST /api/payments/create-checkout-session` | Create Stripe Checkout session                |
| **Authenticated** | `POST /api/payments/verify-session`          | Verify Stripe payment & record transaction    |
| **Owner**         | `POST / GET /api/equipment/owner`            | List new gear & view owner analytics          |
| **Owner**         | `GET /api/bookings/owner`                    | View paginated bookings for owner's gear      |
| **Owner / Admin** | `PATCH / DELETE /api/equipment/:id`          | Update or delete equipment                    |
| **Admin**         | `GET /api/admin/analytics`                   | Platform-wide metrics & monthly booking stats |
| **Admin**         | `GET / PATCH / DELETE /api/admin/users`      | Manage users and assign roles                 |
| **Admin**         | `GET / PATCH /api/admin/equipment`           | Moderate equipment (`Approved` / `Rejected`)  |
| **Admin**         | `GET /api/admin/bookings`                    | Monitor all platform rental bookings          |
