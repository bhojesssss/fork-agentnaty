# natynext.com

The NATY client site and team dashboard. Next.js 16 (App Router, Cache Components), no CSS framework: tokens in `src/app/globals.css` follow `../DESIGN.md`.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # contact-form validation tests
npm run build
```

Without a `.env.local`, everything still runs locally on **sample data held in memory** (labelled "Sample data" in the dashboard), and `/dashboard` accepts any password in `next dev` only. Production refuses to sign in until `DASHBOARD_PASSWORD` is set.

## Connect Supabase

1. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `DASHBOARD_PASSWORD`. Set the same three in the hosting provider.
2. Run `supabase/migrations/001_dashboard.sql` once in the Supabase SQL editor. It adds an inquiry `stage`, an `invoices` table, and loosens two old constraints so the dashboard can add projects and members.
3. Image uploads use the existing Storage buckets `project-previews` and `member-photos` (public read).

The anon key is no longer used: every read and write goes through the server routes in `src/app/api`.

## Pages

| Route | What |
|---|---|
| `/` | Homepage from the FigCraft design (`../natynext-home.figcraft`, page "Homepage") |
| `/works` | Every project, labelled by what it really is |
| `/contact` | Project form → `contact_submissions` (Inquiries in the dashboard). `?plan=basic|interactive|scale|custom` preselects the budget |
| `/dashboard` | Overview (month calendar), Inquiries, Projects, Members, Invoices |

## Notes

- **Hero showcase** (`src/components/showcase/`): a silver laptop in CSS 3D that opens on scroll while the Kopi Senja example site builds on its screen; a phone slides in with the mobile version. Desktop screens at least 680px tall pin it over 300vh and scroll drives it; phones and short screens play it once by time; reduced motion shows it finished. The screens are HTML laid out at 1000px (phone 300px) and scaled to fit.
- **Invoice PDF** (`src/components/invoice/InvoiceDocument.tsx`, `src/lib/invoice.ts`) is the client template from the old repo's `invoice-dashboard` branch. One addition since: a schedule stage can be tagged PAID (green), next to THIS INVOICE and UPCOMING. Change the dashboard form freely; leave these two alone unless the template itself changes.
- **Traffic** is not connected: no analytics provider has been chosen. The overview ships the "traffic not connected" state; visit bars per day come once a provider is picked.
- Public pages cache projects and members for an hour; saving in the dashboard refreshes them.
