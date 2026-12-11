# EquipRent — Equipment Rental Platform

**EquipRent** is a full-stack equipment rental marketplace where equipment owners can list gear for rent and customers can browse, book, and pay securely online for daily, weekly, or monthly rental periods.

## Live URL
- **Frontend:** 
- **Backend API:**  

## Key Features
- **Authentication & Role-Based Access Control (RBAC):**
  - Email/password registration (with password strength validation) and Google social login via BetterAuth + MongoDB Adapter.
  - Custom Express JWT middlewares (`verifyToken`, `verifyRenter`, `verifyOwner`, `verifyAdmin`) securing all private API routes.
- **Public Marketplace & Discovery:**
  - Animated Hero showcase, Featured Equipment (`limit(6)`), Categories, Why Choose Us, Customer Reviews carousel, How It Works, and Trusted Owners sections powered by Framer Motion.
  - All Equipment catalog with server-side search (name, location, category), filtering (category, rental type, price range, availability), sorting, and pagination.
- **Booking & Stripe Payments:**
  - Private Equipment Details page with availability checking, duration-based rental cost calculation, favorites management, and Stripe Checkout integration.
  - Automatic booking status updates and transaction recording in the `payments` collection.
- **Role-Based Dashboards & Analytics:**
  - **Customer Dashboard:** My Rentals (with Pay Now / Cancel for pending bookings and pagination), Favorites, and Profile management.
  - **Owner Dashboard:** Analytics KPIs & monthly earnings chart, Add Equipment (with imgbb upload), My Equipment (update/delete), My Equipment Rental, and Profile.
  - **Admin Dashboard:** Platform Analytics & monthly booking statistics, All Users (role management), All Equipment (approve/reject/update/delete), All Rentals, and Profile.
- **Automation & UX:**
  - Light / Dark mode toggle persisted in `localStorage`.
  - Scheduled `node-cron` job that marks expired rentals as `Completed`, restores equipment inventory, and sends automated `nodemailer` email notifications to Renters and Owners.

## Tech Stack & NPM Packages

### Frontend (`equipment-rental-frontend`)
- `next` (`16.5.1`), `react`, `react-dom`
- `better-auth`, `@better-auth/mongo-adapter`, `mongodb`
- `framer-motion`
- `tailwindcss`, `daisyui`

### Backend (`rental-backend`)
- `express`, `mongodb`, `dotenv`
- `jsonwebtoken`
- `stripe`
- `node-cron`
- `nodemailer`
