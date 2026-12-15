# ClearLine — AI Trade Compliance & Invoice Reconciliation SaaS

> Catch invoice & packing list discrepancies before US Customs does.

## Stack

| Layer | Technology |
|---|---|
| Frontend & API | Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS |
| AI Engine | Google Gemini 3.5 Flash + Groq fallback — multimodal structured output |
| Auth | Supabase Auth (email + password) |
| Database & Storage | Supabase (PostgreSQL + Private Buckets) |
| Payments | Stripe ($49/mo subscription + billing portal) |
| Inbound Email | Resend Inbound / Postmark webhook |
| Exports | SheetJS (.xlsx) + QuickBooks CSV |

## Features

- **Guest Demo Mode** — 1 free audit, no signup required
- **Free Tier** — 3 audits/month after signup
- **Pro Tier** — unlimited audits, email-to-audit, permanent history
- **3-document reconciliation** — Commercial Invoice + Packing List + Bill of Lading
- **10-digit HTS code validation** per US CBP requirements
- **Quantity, weight, and math variance detection**
- **Inline discrepancy resolution drawer** with 1-click fixes
- **Split-screen PDF/image viewer** alongside audit table
- **Email-to-Audit** — forward supplier emails, get results in your inbox
- **3-tab Excel export** — Summary, Line Items, QuickBooks Import
- **About page** explaining the problem, costs, and ROI for trade teams
- **Institutional UI** — Stripe/Linear/Mercury aesthetic, never an AI demo

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up environment variables

Create `.env.local` and fill in your keys:

```bash
# Supabase — https://supabase.com
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...

# Google Gemini — https://aistudio.google.com
GEMINI_API_KEY=AQ...

# Groq (optional fallback) — https://console.groq.com
GROQ_API_KEY=gsk_...

# Stripe — https://stripe.com
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRO_PRICE_ID=price_...   # $49/mo recurring product

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# SMTP (Resend recommended)
SMTP_HOST=smtp.resend.com
SMTP_PORT=465
SMTP_USER=resend
SMTP_PASS=                      # Resend API key
SMTP_FROM=noreply@clearline.app

# Inbound email webhook secret
INBOUND_EMAIL_SECRET=
```

### 3. Set up Supabase

Run `supabase/schema.sql` in the Supabase SQL Editor. Then create the storage bucket:

```sql
insert into storage.buckets (id, name, public)
  values ('audit-files', 'audit-files', false);
```

### 4. Configure Stripe webhook

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Copy the `whsec_...` secret into `STRIPE_WEBHOOK_SECRET`.

### 5. Configure inbound email (Resend)

In Resend dashboard → Inbound → set the webhook URL to:
```
https://your-domain.com/api/webhooks/email
```

### 6. Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
clearline-saas/
├── app/
│   ├── page.tsx                        # Landing page
│   ├── about/page.tsx                  # What is ClearLine, ROI, who it's for
│   ├── audit/
│   │   ├── page.tsx                    # Upload dropzone (State A)
│   │   └── [id]/page.tsx               # Split-screen workspace (State B)
│   ├── history/page.tsx                # Audit compliance ledger
│   ├── settings/page.tsx               # Billing & email forwarding
│   ├── sign-in/ & sign-up/             # Supabase Auth pages (custom UI)
│   └── api/
│       ├── audit/route.ts              # AI reconciliation + quota enforcement
│       ├── export/route.ts             # .xlsx / QuickBooks CSV
│       ├── stripe/checkout/route.ts    # Checkout session
│       ├── stripe/portal/route.ts      # Billing portal redirect
│       ├── stripe/webhook/route.ts     # Subscription lifecycle sync
│       └── webhooks/email/route.ts     # Inbound email processor
├── components/
│   ├── Navbar.tsx                      # Sticky header + usage badge + sign-out
│   ├── DropzoneGrid.tsx                # 3-slot document dropzone
│   ├── PdfSplitViewer.tsx              # Tabbed PDF/image viewer
│   ├── ReconciliationTable.tsx         # Audit table + resolution drawer
│   └── StatusPill.tsx                  # Compliance status pill
├── lib/
│   ├── aiAuditPrompt.ts                # Gemini + Groq structured output, model fallback chain
│   ├── auth.ts                         # Supabase Auth server helpers
│   ├── supabase.ts                     # DB admin client + TypeScript types
│   ├── supabase-browser.ts             # Browser Supabase client singleton
│   ├── sampleData.ts                   # Pre-built sample shipment payload
│   └── exportExcel.ts                  # 3-tab .xlsx + QuickBooks CSV generator
├── proxy.ts                            # Auth middleware + guest rate limiting (Next.js 16)
├── supabase/schema.sql                 # Full DB schema with RLS policies
└── .env.local                          # Environment variables (never committed)
```

## Deployment

Recommended: [Vercel](https://vercel.com) — zero config for Next.js.

```bash
npm run build
```

Set all env vars in Vercel project settings. Update `NEXT_PUBLIC_APP_URL` to your production domain and re-register the Stripe webhook pointing to the production URL.

## UI Design System

| Token | Value |
|---|---|
| Canvas | `#F8FAFC` |
| Card Surface | `#FFFFFF` |
| Border | `#E2E8F0` |
| Primary Text | `#0F172A` |
| Secondary Text | `#475569` |
| Action Button | `#0F172A` (white text) |
| Verified Match | `#DCFCE7` |
| HTS/Weight Warning | `#FEF3C7` |
| Critical Mismatch | `#FEE2E2` |

Typography: **Inter** for UI, **JetBrains Mono** (`tabular-nums`) for all codes, quantities, and currency figures.
