# Changelog

## v1.4.0

### Added or Changed
- Added a **Checkout Payment Options** ON/OFF toggle button on the Admin Panel Payment Gateway page (`/payments`) — light grey when **OFF**, green when **ON**
- Connected `/checkout` directly to the Admin Panel payment gate toggle: when **ON**, Step 4 shows the enabled payment options (`Online Card Checkout`, `Pay at JBR Beach Centre`, `WhatsApp Payment Link`); when **OFF**, the payment step and options are completely hidden so bookings flow straight to Confirmation
- Added an auto-dismissing (`~2.8s`) confirmation popup (`SaveToast`) for saving payment gateway settings, toggling checkout payment options, updating CRM settings, changing the admin password, updating the logo, and adding staff
- Dedicated the Solari Admin Panel to port `3005` (`CRM_API_URL=http://localhost:3005`) with shared webhook secret and Solari brand verification (`brand: solari-sea-safari-dubai`) plus a local `.jsonl` queue fallback so Solari leads and bookings always go strictly to Solari's Admin Panel
- Fixed a React hydration mismatch on `/payments` webhook URL rendering
- Added this `CHANGELOG.md`

### Removed
- Removed shared fallback targeting port `3001` from Solari's CRM ingestion configuration


## v1.3.0

### Added or Changed
- Added a Country Code selector dropdown (`UAE +971` default, 50+ countries, plus `Other (+)`) and restricted phone input allowing only numbers (`0–9`) and an optional leading `+` across `/checkout`, `/contact`, and API validation
- Added strict client and server Gmail/email validation with common domain typo detection and MX DNS lookup
- Added a Show/Hide password toggle (`Eye` / `EyeOff`) on Admin Panel login and Admin Security password settings


## v1.2.0

### Added or Changed
- Added the connected **Solari Admin Panel CRM** (`admin-panel/`) with booking deals pipeline, guest leads, contacts, invoices, weather Safety Control, currency switcher, custom brand logo upload, and Payment Gateway settings
- Updated the homepage hero section with enhanced HD aerial island beachfront photography
- Updated `README.md` and `admin-panel/README.md` documentation


## v1.1.0

### Added or Changed
- Redesigned Section 3 showcase to display all three JBR plans (`Full Day Experience — AED 500`, `Full Experience — AED 450`, and `Beach Camp Experience — AED 350`) with balanced spacing
- Added smooth slide/wipe scroll animation on **The Journey** section (`On the Water`, `Golden Hour`, `Around the Table`, `After Dark`)
- Redesigned the FAQ section (`Questions, answered`) and expanded `/checkout` into a clickable 5-step flow with plan selection, custom operating date calendar, and time-of-day selector


## v1.0.0

### Added or Changed
- Initial Next.js, Tailwind CSS, and Prisma/SQLite release for Solari Sea Safari Dubai (`/`, `/checkout`, `/contact`)
- Added live slot availability, Stripe payment intent & webhook verification, and contact/booking API endpoints

### Removed
- Replaced legacy Cloudflare D1 edge adapter dependencies with unified Prisma database layer
