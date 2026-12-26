# Client Management System

A modern, responsive SaaS-style Client Management System (`ClientFlow`) built using **Google Antigravity** with pure HTML, CSS, and vanilla JavaScript. Manage clients, track active projects and deadlines, record invoices and payments, print clean invoices, and keep everything synced offline inside your browser's `localStorage` — with zero backend or build tools required.

## Key Features

- **Demo Admin Login (`index.html`)** — Split-screen sign-in page with a one-click **Fill Demo** helper, password visibility toggle, inline validation, and "Keep me signed in" session persistence.
- **Dashboard (`dashboard.html`)** — Animated KPI counters (Total Clients, Active Projects, Pending Payments, Monthly Revenue), interactive HiDPI `<canvas>` 6-month Paid vs. Due revenue chart with hover tooltips, recent activity timeline, upcoming deadlines, and quick **Mark Paid** actions on pending invoices.
- **Clients Directory (`clients.html`)** — Full CRUD (add, edit, delete with confirmation modal), live search, status filter chips (`All`, `Active`, `Lead`, `Inactive`), and automatic project count / total paid summaries.
- **Client Details (`client-details.html`)** — Dedicated client profile with contact links (`mailto:` / `tel:`), financial overview strip, and tabbed views for linked **Projects**, **Payments**, and timestamped **Notes** with quick-add modals.
- **Projects Tracker (`projects.html`)** — Track project title, linked client, deadline (with automatic **Overdue** indicators), budget, and status (`Planning`, `In Progress`, `Review`, `Completed`, `On Hold`) with search and status/client filters.
- **Payments & Printable Invoices (`payments.html`)** — Complete invoice ledger with `Paid` / `Due` status toggle, search and filters, and a print-ready invoice preview modal styled with `@media print` (supports **Save as PDF**).
- **Settings & Data Backup (`settings.html`)** — Light / Dark mode switcher (synced across all pages with no flash on load), editable business profile, currency selector (`USD`, `EUR`, `GBP`, `CAD`, `AUD`, `INR`, `BDT`), default invoice tax rate, **Export / Import Data as JSON**, and **Reset to Sample Data**.
- **Responsive App Shell & UX** — Collapsible desktop sidebar, slide-out mobile drawer, top bar global search (press `/` to focus) across clients/projects/invoices, toast notifications, inline form validation, helpful empty states, and tables that automatically convert into cards on mobile viewports.

## Tech Stack

- **HTML5** — Separate semantic pages using plain `<script>` tags (no ES modules)
- **CSS3** — Design tokens with CSS custom properties, Light/Dark themes, Flexbox/Grid responsive layouts, smooth transitions, and `@media print` invoice styles
- **Vanilla JavaScript (ES5/ES6)** — `localStorage` data engine, dynamic sample seed data, HTML escaping, animated counters, and native `<canvas>` charting
- **Inline SVG Icons** — Zero external icon libraries, CDNs, or network dependencies

## Screenshots

### Login Page
![Login Page](screenshots/1.png)

### Dashboard
![Dashboard](screenshots/2.png)

### Clients Directory
![Clients Directory](screenshots/3.png)

### Projects Tracker
![Projects Tracker](screenshots/4.png)

### Payments & Invoices
![Payments & Invoices](screenshots/5.png)

### Settings
![Settings](screenshots/6.png)

## Project Structure

```text
client management system/
├── index.html              # Login page
├── dashboard.html          # Dashboard overview & revenue chart
├── clients.html            # Client directory
├── client-details.html     # Client profile, projects, payments & notes
├── projects.html           # Projects tracker
├── payments.html           # Payments ledger & printable invoice
├── settings.html           # Theme, business info, JSON backup/restore
├── css/
│   └── style.css           # Design system, dark/light themes, responsive & print styles
├── js/
│   ├── storage.js          # localStorage engine, seed data, auth & shared UI shell
│   ├── login.js
│   ├── dashboard.js
│   ├── clients.js
│   ├── client-details.js
│   ├── projects.js
│   ├── payments.js
│   └── settings.js
├── screenshots/            # App screenshots folder
└── README.md
```

## How to Run Locally

1. Clone or download this repository:
   ```bash
   git clone https://github.com/nurulislamkhanrafael/Client-Management-System.git
   cd Client-Management-System
   ```
2. Open `index.html` directly in any modern web browser (no server or `npm install` needed).
3. Sign in using the demo admin account (or click **Fill Demo**):
   - **Email:** `admin@clientflow.io`
   - **Password:** `admin123`
4. Sample data loads automatically on first visit and is saved locally in your browser under `localStorage` (`clientflow_data_v1`). Use **Settings → Export Data as JSON** anytime to back up your workspace.

> **Tip:** To print or save an invoice as PDF, open **Payments**, click the printer icon on any row, and press **Print Invoice**.

---

Built with **Google Antigravity**.
