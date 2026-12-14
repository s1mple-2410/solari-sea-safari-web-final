# Admin Panel & CRM (`admin-panel/`)

Welcome! This folder is a complete, clean **black-and-white Admin Panel & CRM** where staff manage bookings, customers, bills, bad-weather safety changes, payment gateways, and store settings for **Solari Sea Safari Dubai**.

- It is **already connected** to the Solari Sea Safari website in the main folder.
- You can **also copy this `admin-panel/` folder and connect it to ANY other website or online store**.

---

## What Can You Do Inside This Admin Panel?

- **Dashboard (`/dashboard`):** See total bookings, money earned, monthly bar charts, and quick pending requests.
- **Deals (`/deals`):** Drag and drop booking cards across columns (*New Request → Slot Check → Payment Link Sent → Confirmed → Completed*).
- **Leads (`/leads`):** See website questions and turn any question into a booking deal in one click.
- **Contacts (`/contacts`):** Full list of guests, repeat visitors, and how much they spent.
- **Experiences (`/catalog`):** List of all Solari packages and prices (`AED 500`, `AED 450`, `AED 350`).
- **Calendar (`/calendar`):** See what bookings are happening each day.
- **Safety Control (`/safety`):** If sea weather is bad, select the JBR pier or beach camp, date, and reason, see affected guests, and reschedule, give credit, refund, or message everyone on WhatsApp at once.
- **Bills / Invoices (`/invoices`):** View, print, sort by date/price/name, filter by typed `dd-mm-yyyy` date or date picker, or create manual bills.
- **Payment Gateway (`/payments`):** Turn on Stripe, Telr, Network International, or PayTabs and switch between Test and Live mode.
- **Tasks & Notes (`/tasks`, `/notes`):** Team to-do list and notes.
- **Settings (`/settings`):** Change company name, **upload your own logo**, switch money currency (**`AED`, `USD`, `EUR`, `GBP`, `SAR`, `INR`**), change VAT %, and update staff login password.

---

## Step-by-Step: Run Locally on Your Computer

### From the main Solari Sea Safari folder:
1. Install dependencies for `admin-panel` (`npm.cmd run install:admin` or `npm.cmd --prefix admin-panel install`).
2. Copy the example settings file:
   - **Windows PowerShell:** `Copy-Item admin-panel\.env.example admin-panel\.env.local`
   - **Mac / Linux:** `cp admin-panel/.env.example admin-panel/.env.local`
3. Start the Admin Panel:
   ```bash
   npm run dev:admin
   ```
   *(Or on Windows PowerShell: `npm.cmd run dev:admin`)*
4. Open `http://localhost:3001` in your browser!
   - **Default Email:** `admin@solariseasafari.ae`
   - **Default Password:** `solari-crm-2026`

*(If you copy `admin-panel/` alone to a brand-new folder, run `npm install` then `npm run dev` right inside `admin-panel/`!)*

---

## Settings File (`admin-panel/.env.local`) — Only What You Need

| Name | When do you need it? | Example | What it does |
|---|---|---|---|
| `CRM_ADMIN_EMAIL` | Needed | `admin@solariseasafari.ae` | Email to log into Admin Panel |
| `CRM_ADMIN_PASSWORD` | Needed | `my-strong-password` | Password to log in |
| `CRM_SESSION_SECRET` | Needed when live online | `long-random-text-here` | Keeps staff logins safe |
| `NEXT_PUBLIC_STOREFRONT_URL` | Needed | `http://localhost:3000` | Link back to your main website |
| `CRM_WEBHOOK_SECRET` | Needed when live online | `same-secret-as-website` | Stops strangers from sending fake bookings |
| `CRM_BUSINESS_NAME` | Optional | `Solari Sea Safari Dubai` | Changes brand name if used on another store |
| `CRM_DEFAULT_CURRENCY` | Optional | `AED` | Sets your starting currency (`AED`, `USD`, `EUR`, `GBP`, `SAR`, `INR`) |
