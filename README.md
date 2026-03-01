# Aarti Booking System | आरती बुकिंग सेवा

A production-ready **Next.js** web application and **PWA** for village temple Aarti date booking, themed around **Chhatrapati Shivaji Maharaj** and the Maratha Empire.

Villagers can select their village, view available and booked dates on a calendar, and book a slot for their Aarti. Admins can manage villages, devotees, and bookings. SMS reminders are sent automatically before the booked date.

---

## Tech Stack

| Layer       | Technology                                      |
| ----------- | ----------------------------------------------- |
| Framework   | Next.js 14 (App Router, Server Actions, RSC)    |
| Styling     | Tailwind CSS (Bhagwa/Saffron Maratha theme)     |
| Database    | Neon DB (PostgreSQL) via `@neondatabase/serverless` |
| PWA         | `next-pwa` (installable, offline fallback)      |
| SMS         | Fast2SMS (placeholder, swappable with Twilio/MSG91) |
| Auth        | Basic Auth middleware on `/admin` routes         |
| Deployment  | Vercel (with Cron Jobs for SMS reminders)        |

---

## Project Structure

```
shiv/
├── .env.local                 # Environment variables (DB, Auth, SMS)
├── schema.sql                 # PostgreSQL schema (run in Neon SQL Editor)
├── vercel.json                # Vercel Cron job config (daily SMS at 7 AM)
├── next.config.mjs            # PWA + Next.js configuration
├── tailwind.config.ts         # Bhagwa/Maratha color theme
├── scripts/
│   └── generate-icons.js      # PWA icon generator script
├── public/
│   ├── manifest.json          # PWA manifest
│   ├── offline.html           # Offline fallback page
│   └── icons/                 # PWA icons (72px - 512px)
└── src/
    ├── middleware.ts           # Basic Auth for /admin routes
    ├── lib/
    │   ├── db.ts              # Neon DB connection utility
    │   ├── actions.ts         # All Server Actions (villages, devotees, bookings)
    │   └── sms.ts             # SMS utility (Fast2SMS integration)
    ├── components/
    │   ├── Header.tsx         # Saffron gradient header with navigation
    │   ├── Footer.tsx         # Dark footer with Shivaji Maharaj quote
    │   ├── Calendar.tsx       # Monthly calendar with booking status colors
    │   ├── BookingModal.tsx   # Booking form modal (name, mobile, details)
    │   └── VillageCard.tsx    # Village selection card component
    └── app/
        ├── layout.tsx         # Root layout with PWA meta tags
        ├── globals.css        # Tailwind base + Maratha theme styles
        ├── page.tsx           # Home page (hero section + village list)
        ├── not-found.tsx      # Custom 404 page
        ├── village/
        │   └── [id]/page.tsx  # Calendar view per village
        ├── admin/
        │   ├── layout.tsx     # Admin navigation tabs
        │   ├── page.tsx       # Dashboard with stats
        │   ├── villages/      # Village CRUD management
        │   ├── devotees/      # Devotee list + manual registration
        │   └── bookings/      # Booking list + cancellation
        └── api/
            ├── bookings/route.ts              # GET bookings (calendar data)
            └── cron/sms-reminders/route.ts    # CRON endpoint for SMS reminders
```

---

## Database Schema

Three tables managed via raw SQL (no ORM):

- **`villages`** — id, name (unique), created_at
- **`devotees`** — id, village_id (FK), name, mobile_number (unique, mandatory), basic_details, created_at
- **`aarti_bookings`** — id, village_id (FK), devotee_id (FK), booking_date, status (confirmed/cancelled), created_at
  - Unique constraint: one booking per village per date

---

## Getting Started

### 1. Clone and Install

```bash
cd shiv
npm install
```

### 2. Set Up Neon DB

1. Create a project at [neon.tech](https://neon.tech)
2. Copy the connection string
3. Open `.env.local` and replace the `DATABASE_URL`:

```env
DATABASE_URL=postgresql://username:password@ep-xxxxx.us-east-2.aws.neon.tech/aarti_booking?sslmode=require
```

### 3. Run the SQL Schema

Open the **Neon SQL Editor** (or any PostgreSQL client) and run the contents of `schema.sql`. This creates all tables, indexes, and seeds 5 sample villages in Marathi.

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### 5. Access Admin Panel

Navigate to [http://localhost:3000/admin](http://localhost:3000/admin)

Default credentials (change in `.env.local`):
- **Username:** `admin`
- **Password:** `shivaji@123`

---

## Core Features

### Public / User Facing (PWA)

- **Home Page** — Visually striking landing page honoring Chhatrapati Shivaji Maharaj
- **Village Selection** — Select village from a list to view the calendar
- **Calendar View** — Monthly calendar per village:
  - **Orange/Green** = Available (click to book)
  - **Red** = Booked (shows devotee's name)
  - **Grey** = Past date (cannot book)
- **Booking Flow** — Enter name, mobile number, and optional details to book an available date
- **Installable PWA** — Users can install the app on their phones with offline support

### Admin Panel (`/admin`)

- **Dashboard** — Overview stats (villages, devotees, total bookings, upcoming bookings)
- **Village Management** — Add, edit, and delete villages
- **Devotee Management** — View all registered devotees, add new devotees manually, search and filter by village
- **Booking Management** — View all bookings, filter by village/status, cancel upcoming bookings

### SMS Notification System

- **API Route:** `/api/cron/sms-reminders`
- Triggered daily via Vercel Cron (configured in `vercel.json` at 7 AM)
- Sends reminders for bookings that are:
  - **2 days away**
  - **1 day away**
  - **On the day**
- Messages are in **Marathi** with Shivaji Maharaj greeting
- Uses **Fast2SMS** API (placeholder mode when API key is not set — logs to console)

---

## Environment Variables

| Variable              | Description                                  | Default            |
| --------------------- | -------------------------------------------- | ------------------ |
| `DATABASE_URL`        | Neon DB PostgreSQL connection string          | *(required)*       |
| `ADMIN_USERNAME`      | Admin panel username                         | `admin`            |
| `ADMIN_PASSWORD`      | Admin panel password                         | `shivaji@123`      |
| `SMS_API_KEY`         | Fast2SMS API key (or your SMS provider)       | placeholder mode   |
| `SMS_SENDER_ID`       | SMS sender ID                                | `AARTI`            |
| `NEXT_PUBLIC_APP_URL` | Public app URL                               | `http://localhost:3000` |
| `CRON_SECRET`         | Secret token to secure the CRON endpoint     | *(optional)*       |

---

## Design Theme

- **Color Palette:** Bhagwa (Saffron `#FF671F`) as primary, charcoal/dark brown for contrast
- **Typography:** Georgia (headings) + Inter (body) for a monumental yet readable feel
- **Language:** Marathi primary, English secondary (bilingual UI)
- **Mobile-first** responsive design with premium card-based components

---

## Deployment (Vercel)

```bash
# Push to GitHub, then import to Vercel
# Set environment variables in Vercel Dashboard
# Cron job is auto-configured via vercel.json
```

The `vercel.json` configures a daily CRON at `0 7 * * *` (7:00 AM UTC) hitting `/api/cron/sms-reminders`.

---

## SMS Provider Setup

The app ships with **Fast2SMS** integration. To switch providers:

1. Edit `src/lib/sms.ts`
2. Replace the `sendSMS` function with your provider's API call
3. Set `SMS_API_KEY` in `.env.local`

Supported providers (swap in easily): Fast2SMS, Twilio, MSG91, Textlocal.

---

## Scripts

```bash
npm run dev       # Start development server
npm run build     # Production build
npm run start     # Start production server
npm run lint      # Run ESLint
node scripts/generate-icons.js  # Regenerate PWA placeholder icons
```

---

*Jay Shivaji! Jay Bhavani!*
