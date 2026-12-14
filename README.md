# Solari Sea Safari Dubai — Website & Connected Admin Panel

Welcome! This repository contains **two connected parts** working together in one folder:

1. **The Main Website** (in the main folder — runs on `http://localhost:3000`)
   - **Home & Experience (`/`)** — Editorial showcase of all three JBR experiences (**Full Day Experience — AED 500**, **Full Experience — AED 450**, and **Beach Camp Experience — AED 350**), inclusions, the 4-stage interactive **The Journey** scroll showcase, JBR meeting location, gallery, and interactive **Questions, answered** FAQ section.
   - **Contact & Support (`/contact`)** — Direct JBR channels (Phone, WhatsApp, Email) and segmented enquiry forms (`General Enquiry`, `Booking Enquiry`, `Report an Issue`) stored in the database and forwarded to the CRM.
   - **5-Step Checkout (`/checkout`)** — Interactive 5-step booking flow (`01 Experience` plan selection, `02 Booking Details` calendar & time-of-day selector, `03 Guest Details`, `04 Payment`, `05 Confirmation`) with clickable step navigation, automatic AED total calculation, and server-verified Stripe payment confirmation.
2. **The Admin Panel / CRM** (inside the **`admin-panel/`** folder — runs on `http://localhost:3001`)
   - Staff can log in to manage booking deals (Kanban & table), customer leads, contacts, bills/invoices, weather Safety Control, payment gateways, currency (`AED`, `USD`, `EUR`, `GBP`, `SAR`, `INR`), and custom brand logo.

> **Already Connected:** Every booking on `/checkout`, verified Stripe payment, and message on `/contact` is automatically forwarded to `admin-panel/`. Read **[admin-panel/README.md](admin-panel/README.md)** for full CRM details.

---

## Inside This Folder

```text
.
├── admin-panel/        # Standalone CRM & Operations Admin Panel (port 3001)
├── prisma/
│   ├── schema.prisma   # Database schema (Slot, Booking, Enquiry)
│   └── seed.mjs        # Seeds 30 days of check-in slots (10:00, 15:00, 16:00 GST)
├── public/
│   └── assets/         # Optimized WebP & HD photography for JBR, island camp & sea safari
├── src/
│   ├── app/
│   │   ├── api/        # Backend routes (slots, bookings, payments, webhooks, enquiries, admin)
│   │   ├── checkout/   # 5-step booking & Stripe payment flow
│   │   ├── contact/    # Contact & Support page with 3 enquiry types
│   │   ├── globals.css # Brand design tokens (#FFFFFF, #101820, #167C91)
│   │   ├── layout.tsx  # Manrope font, OpenGraph, Twitter & SEO metadata
│   │   └── page.tsx    # Homepage & Schema.org JSON-LD structured data
│   ├── components/     # Hero, Header, Footer, JourneyShowcase, BookingDateTimePicker & Faq
│   └── lib/            # Business config & plans (site.ts), Prisma, Stripe, Email & CRM sync
├── .env.example        # Website environment variables template
├── next.config.mjs     # Standalone Next.js configuration
├── package.json        # Dependencies and scripts
└── README.md           # You are reading this file
```

---

## Step-by-Step: Run on Your Computer (Local)

You need **Node.js (version 20 or newer)** installed on your computer.

### On Windows (PowerShell or Command Prompt)

1. Download or clone the repository:
   ```powershell
   git clone https://github.com/s1mple-2410/solari-sea-safari-web-final.git
   cd solari-sea-safari-web-final
   ```
2. Install dependencies for both the Website and `admin-panel`:
   ```powershell
   npm.cmd install
   npm.cmd run install:admin
   ```
3. Create your local environment files:
   ```powershell
   Copy-Item .env.example .env
   Copy-Item admin-panel\.env.example admin-panel\.env.local
   ```
4. Initialize the local SQLite database and seed 30 days of check-in slots:
   ```powershell
   npx.cmd prisma db push
   npm.cmd run db:seed
   ```
5. Open **two terminal windows** to start both apps:
   - **Window 1 (Starts the Website):**
     ```powershell
     npm.cmd run dev
     ```
   - **Window 2 (Starts the Admin Panel):**
     ```powershell
     npm.cmd run dev:admin
     ```
6. Open in your browser:
   - **Website:** `http://localhost:3000`
   - **Contact & Support:** `http://localhost:3000/contact`
   - **Checkout:** `http://localhost:3000/checkout`
   - **Admin Panel:** `http://localhost:3001` (Default login: `admin@solariseasafari.ae` / `solari-crm-2026`)

*(Tip: On Command Prompt (`cmd.exe`), you can type `npm` and `npx` instead of `npm.cmd` and `npx.cmd`.)*

---

### On Mac or Linux

1. Open Terminal and run:
   ```bash
   git clone https://github.com/s1mple-2410/solari-sea-safari-web-final.git
   cd solari-sea-safari-web-final
   npm install
   npm run install:admin
   cp .env.example .env
   cp admin-panel/.env.example admin-panel/.env.local
   npx prisma db push
   npm run db:seed
   ```
2. Open **two Terminal tabs**:
   - **Tab 1 (Website):**
     ```bash
     npm run dev
     ```
   - **Tab 2 (Admin Panel):**
     ```bash
     npm run dev:admin
     ```
3. Open `http://localhost:3000` for the website and `http://localhost:3001` for the admin panel.

---

## Settings File (`.env`) — Only What You Need

On your own computer, SQLite (`file:./dev.db`) works immediately out of the box. When enabling live payments, emails, or deploying online, configure these variables in `.env`:

| Name | Required? | Example | What it does |
|---|---|---|---|
| `DATABASE_URL` | Required | `file:./dev.db` | Local SQLite path (or `postgresql://...` in production) |
| `NEXT_PUBLIC_SITE_URL` | Needed when live | `https://solariseasafari.ae` | Public site URL used for SEO canonicals & metadata |
| `STRIPE_SECRET_KEY` | For card payments | `sk_live_...` / `sk_test_...` | Server-side Stripe API key (never exposed to browser) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | For card payments | `pk_live_...` / `pk_test_...` | Client-side Stripe Elements publishable key |
| `STRIPE_WEBHOOK_SECRET` | For Stripe webhooks | `whsec_...` | Verifies Stripe webhook signatures on `/api/webhooks/stripe` |
| `SMTP_HOST` / `SMTP_PORT` | Optional | `smtp.gmail.com` / `587` | SMTP server for booking confirmation emails |
| `SMTP_USER` / `SMTP_PASS` | Optional | `operation@solariseasafari.ae` | SMTP login credentials (logs to console if unset) |
| `EMAIL_FROM` | Optional | `Solari Sea Safari <operation@solariseasafari.ae>` | Sender address for confirmation emails |
| `ADMIN_TOKEN` | For Admin APIs | `your-secure-random-token` | Bearer token protecting `/api/admin/bookings` and `/api/admin/enquiries` |
| `CRM_API_URL` | For Admin Panel sync | `http://localhost:3001` | URL of the running `admin-panel/` CRM server |
| `CRM_WEBHOOK_SECRET` | Needed when live | `same-secret-as-admin-panel` | Shared secret sent in `x-crm-secret` header to `admin-panel` |

*(For Admin Panel settings like login email/password, session secret, and currency, see [`admin-panel/README.md`](admin-panel/README.md).)*

> **Payment Security Note:** Booking confirmation never runs client-side or uses fake payment success. Bookings remain `PENDING` until Stripe PaymentIntent status is verified server-side via `/api/payments/verify` or `/api/webhooks/stripe`.

---

## Admin API Endpoints (Token-Protected)

Use `Authorization: Bearer <ADMIN_TOKEN>` to manage bookings and guest enquiries:

- `GET /api/admin/bookings` — List recent bookings
- `PATCH /api/admin/bookings` — Update booking status (`PENDING`, `CONFIRMED`, `CANCELLED`, `REFUNDED`)
- `GET /api/admin/enquiries` — List submitted general, booking, and issue enquiries

---

## How to Put It Online (Hosting Guides)

> **Database Note for Serverless Hosts:** Local SQLite (`file:./dev.db`) resets on serverless/ephemeral hosts like Vercel or Netlify. For production deployment, switch `provider = "postgresql"` in `prisma/schema.prisma`, set `DATABASE_URL` to a managed Postgres database (e.g., Supabase, Neon, RDS, or Cloud SQL), and run `npx prisma db push && npm run db:seed`.

### 1. Host on Vercel (Recommended)

1. Push this repository to GitHub.
2. Go to [Vercel.com](https://vercel.com), click **Add New Project**, and import `s1mple-2410/solari-sea-safari-web-final`.
3. **For Website:** keep **Root Directory** as `.`, add the `.env` variables above (including `CRM_API_URL` and `CRM_WEBHOOK_SECRET`), and click **Deploy**.
4. **For Admin Panel:** import the same GitHub repo a **second time**, set **Root Directory** to `admin-panel`, add the `admin-panel/.env.local` variables, and click **Deploy**.

### 2. Host on Netlify

1. Log in to [Netlify.com](https://app.netlify.com) and click **Add new site → Import from Git**.
2. **Site 1 (Website):** set **Build command** to `npm run build`, **Publish directory** to `.next`, add Website `.env` variables, and deploy.
3. **Site 2 (Admin Panel):** set **Base directory** to `admin-panel`, **Build command** to `npm run build`, **Publish directory** to `admin-panel/.next`, add Admin Panel `.env` variables, and deploy.

### 3. Host on VPS / Docker / Railway / Render

On any Linux server (Ubuntu, DigitalOcean, Railway, Render) with Node 20+:

```bash
npm install
npm run install:admin
npx prisma db push
npm run db:seed
npm run build
npm run build:admin

# Start Website (port 3000) and Admin Panel (port 3001)
npm run start
npm run start:admin
```

*(You can run both with **PM2** behind **Nginx** pointing your main domain to port `3000` and `admin.yourdomain.com` to port `3001`.)*

### 4. Host on cPanel (Node.js App)

1. Clone or upload this repository to your server folder (e.g., `/home/yourname/solari-sea-safari-web-final`).
2. Open **cPanel → Setup Node.js App** (Node 20 or 22) and create two apps:
   - **App 1 (Website):** Application Root `/home/yourname/solari-sea-safari-web-final`.
   - **App 2 (Admin Panel):** Application Root `/home/yourname/solari-sea-safari-web-final/admin-panel`.
3. Add your `.env` variables to each app in cPanel's **Environment variables** section.
4. Run `npm install && npx prisma db push && npm run db:seed && npm run build` for the website and `npm install && npm run build` inside `admin-panel/`, then restart both apps.
