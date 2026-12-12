<div align="center">
  <img src="./public/brand/folioforge-primary.svg" alt="FolioForge" height="48" />

  <p><strong>Your Skills. Your Story. Your Portfolio.</strong></p>

  <p>
    Personal portfolio websites crafted for students, developers, and freshers — complete with an enquiry-to-WhatsApp intake flow, student submission portal, review workflow, and studio admin panel.
  </p>

  <p>
    <a href="#features">Features</a> •
    <a href="#tech-stack">Tech Stack</a> •
    <a href="#getting-started">Getting Started</a> •
    <a href="#admin-panel">Admin Panel</a> •
    <a href="#environment-variables">Environment Variables</a> •
    <a href="#deploy-on-vercel">Deploy on Vercel</a>
  </p>
</div>

<p align="center">
  <img src="./public/images/hero/hero-desktop.png" alt="FolioForge Desktop and Mobile Portfolio Preview" width="100%" />
</p>

---

## Overview

**FolioForge** is a full-stack Next.js application built to showcase portfolio packages, collect student enquiries, manage customer orders and content submissions, preview/review drafts, and publish custom student portfolio websites.

<p align="center">
  <img src="./public/social/linkedin-cover.png" alt="FolioForge Brand Banner" width="100%" />
</p>

### Packages (`src/lib/config.ts`)

| Package | Price | Highlights |
| --- | --- | --- |
| **Starter** | ₹999 | Responsive portfolio, About/Skills/Projects/Education, resume download, GitHub & LinkedIn links, free deployment, 2 revision rounds |
| **Professional** | ₹1,499 | Everything in Starter + premium UI/UX, advanced project showcase, smooth animations, dark/light theme, contact form, basic SEO, custom sections |
| **Premium** | ₹2,499 | Everything in Professional + custom-designed layouts, advanced animations & interactive elements, priority development, 3 revision rounds |

---

## Features

### Public Website
- **Landing & Marketing Pages**: `/`, `/features`, `/examples`, `/pricing`, `/faq`, `/contact`, `/privacy`, `/terms`
- **Interactive Portfolio Demos**:
  - Developer Portfolio (`/demo/developer`)
  - AI/ML Student Portfolio (`/demo/aiml`)
  - Creative Professional Portfolio (`/demo/creative`)
- **Enquiry & WhatsApp Flow** (`/contact`): Validates student enquiries, saves them to SQLite (`POST /api/enquiries`), and prepares/opens a pre-filled WhatsApp message to `+919579111964`.

### Student Portal & Delivery Workflow
- **Information Submission Portal** (`/submit-details/[token]`): Token-gated intake form for student profile details, projects, skills, education, certifications, experience, and file uploads (photo/resume/certificates).
- **Draft Review Portal** (`/review/[token]`): Customer preview & revision approval workflow backed by `orders.max_revisions`.
- **Published Portfolio & Delivery Portal** (`/portfolio/[slug]` and `/delivery/[token]`): Live portfolio rendering and final delivery handoff.

### Admin Panel (`/admin`)
- **Authentication**: Protected via signed `ff_admin_session` HTTP-only cookies and `proxy.ts` (`/admin/login`).
- **Studio Sections**:
  - `/admin` — Overview metrics & recent orders
  - `/admin/enquiries` — Review incoming enquiries and convert them into Customers + Orders
  - `/admin/customers` — Customer directory
  - `/admin/orders` — Order management & submission token generation
  - `/admin/submissions` — Student-submitted portfolio details
  - `/admin/templates` — Portfolio template catalog & previews
  - `/admin/projects` — Project workbench (`/admin/projects/[orderId]`)
  - `/admin/deliveries` — Live URLs, delivery portals, and WhatsApp delivery messages
  - `/admin/settings` — Turnaround days, revision limits, token TTLs, and support contact settings

<details>
  <summary>View Responsive & Brand Visual Assets</summary>
  <br />
  <table>
    <tr>
      <td align="center" width="50%">
        <img src="./public/images/hero/hero-tablet.png" alt="Tablet Hero Preview" width="100%" />
        <br /><sub>Tablet Hero (<code>public/images/hero/hero-tablet.png</code>)</sub>
      </td>
      <td align="center" width="50%">
        <img src="./public/images/hero/hero-mobile.png" alt="Mobile Hero Preview" width="260" />
        <br /><sub>Mobile Hero (<code>public/images/hero/hero-mobile.png</code>)</sub>
      </td>
    </tr>
    <tr>
      <td align="center">
        <img src="./public/social/instagram-post.png" alt="FolioForge Social Post" width="260" />
        <br /><sub>Open Graph / Social Post (<code>public/social/instagram-post.png</code>)</sub>
      </td>
      <td align="center">
        <img src="./public/icon-192.png" alt="FolioForge App Icon" width="128" />
        <br /><sub>App Icon & Favicons (<code>public/icon-192.png</code>, <code>app/icon.svg</code>)</sub>
      </td>
    </tr>
  </table>
</details>

---

## Tech Stack

- **Framework**: Next.js 16.5 (App Router, Turbopack, Cache Components)
- **Language & UI**: React 19, TypeScript 5, Tailwind CSS 4, Lucide Icons, Framer Motion
- **Forms & Validation**: React Hook Form + Zod
- **Database**: SQLite via Node.js built-in `node:sqlite` (`db/migrations/`), with Postgres/Supabase schema migrations in `supabase/migrations/`
- **Storage**: Supabase Storage (`portfolio-public-assets` & `portfolio-private-docs`) or local signed file storage fallback (`src/lib/storage/index.ts`)

---

## Getting Started

### Prerequisites
- **Node.js `>= 22.13.0`** (required for built-in `node:sqlite`)

### Installation & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and configure your values:
   ```bash
   cp .env.example .env.local
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

---

## Admin Panel

There is no public link to the admin dashboard on the main site.

1. Visit `http://localhost:3000/admin` (automatically redirects to `/admin/login`).
2. Sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env.local`.
   - On first database initialization, `src/lib/db/sqlite.ts` seeds the super-admin row in `admin_users` when the table is empty.

---

## Environment Variables

See `.env.example` for the full template:

| Variable | Required | Description |
| --- | --- | --- |
| `ADMIN_EMAIL` | Production | Initial super-admin login email |
| `ADMIN_PASSWORD` | Production | Initial super-admin password (required in `NODE_ENV=production`) |
| `SESSION_SECRET` | Recommended | 16+ char secret for signing admin session cookies |
| `FILE_SIGNING_SECRET` | Recommended | 16+ char secret for signing private asset URLs |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional | Business WhatsApp number (defaults to `+919579111964` in `src/lib/config.ts`) |
| `FOLIOFORGE_DB_PATH` | Optional | Custom SQLite file path (defaults to `./data/folioforge.db` locally or `os.tmpdir()` on Vercel) |
| `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_URL` | Optional | Supabase project URL for Storage uploads |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional | Supabase service role key for Storage uploads & signed URLs |

---

## Deploy on Vercel

1. Set **Node.js Version** to **22.x** (or newer) in Vercel Project Settings.
2. Add the production environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, `FILE_SIGNING_SECRET`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`).
3. Ensure the `portfolio-public-assets` and `portfolio-private-docs` buckets exist in Supabase Storage (defined in `supabase/migrations/0003_rls_and_storage.sql`).

> **Note on Database Persistence**: The app currently queries SQLite via `node:sqlite`. On Vercel serverless, it falls back to `/tmp/folioforge.db` to prevent read-only filesystem errors, which is ephemeral across cold starts. For permanent production database persistence on Vercel, wire queries to Supabase Postgres (migrations are already prepared in `supabase/migrations/`), or deploy on a host with persistent disk storage.

---

## Contact

- **Email**: [bhavinshankur.tech@yahoo.com](mailto:bhavinshankur.tech@yahoo.com)
- **WhatsApp**: [+919579111964](https://wa.me/919579111964)
- **Instagram**: [@bhv.dev](https://www.instagram.com/bhv.dev)
- **LinkedIn**: [Bhavin Shankur](https://www.linkedin.com/in/bhavin-shankur-8421a0371)
