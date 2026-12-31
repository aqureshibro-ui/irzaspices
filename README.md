# IRZA — Pure Homemade Spices

E-commerce storefront for **IRZA Trading Company** (Karachi, Pakistan): a bilingual (English / Urdu RTL) spice shop with a WhatsApp-first cash-on-delivery ordering flow and a secure admin dashboard.

Storefront: `en` + `ur` locales · Shop · Product pages with variants · Persistent cart · COD checkout with Pakistan shipping · WhatsApp order handoff · Admin (auth, products, inventory, orders).

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, `cacheComponents` + Partial Prerendering) |
| UI | React 19, Tailwind CSS v4 (CSS-first tokens in `globals.css`) |
| Motion | GSAP + ScrollTrigger (pinned horizontal timeline), Framer Motion (reveals, transitions), Lenis smooth scroll |
| State | Zustand (persisted cart, PDP selection) |
| Data | libSQL / Turso (SQLite dialect) via Drizzle ORM |
| Validation | Zod |
| Tests | Vitest |
| i18n | Route-nested `[lang]` (en / ur, RTL) with typed dictionaries |

## Quick start

```bash
npm install
cp .env.example .env          # then edit values if needed
npm run db:migrate            # creates ./data/irza.db
npm run db:seed               # categories, 8 products, admin user
npm run dev                   # http://localhost:3000 → redirects to /en
```

**Admin:** `http://localhost:3000/admin` — the admin account is created by `db:seed` from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`. Set strong, unique values before running the seed; never commit real credentials.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` / `start` | Production build / serve |
| `npm run lint` | ESLint (flat config, zero-errors baseline) |
| `npm test` | Vitest unit tests (`src/**/*.test.ts`) |
| `npm run db:migrate` | Apply Drizzle migrations to `data/irza.db` |
| `npm run db:seed` | Idempotent seed (upserts products, resets admin password) |
| `npm run db:studio` | Drizzle Studio (browse data) |

## Environment (`.env`)

| Key | Meaning |
| --- | --- |
| `SITE_URL` | Canonical origin for SEO/sitemap (default `http://localhost:3000`) |
| `DEFAULT_LOCALE` | `en` |
| `DATABASE_URL` | `file:./data/irza.db` |
| `SESSION_SECRET` | Used for admin session cookie integrity — set a long random value in production |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Credentials written by `db:seed` |
| `WHATSAPP_NUMBER` | Optional order handoff number, digits only with country code (e.g. `923001234567`); leave empty to hide all WhatsApp links |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Same number for client-side links; leave empty to hide WhatsApp UI |
| `FREE_SHIPPING_THRESHOLD` | PKR amount for free shipping (default `3000`) |
| `SHIPPING_FEE` | Flat fee in PKR (default `250`) |

## Architecture

```
src/
├── app/
│   ├── [lang]/                 # en + ur storefront (generateStaticParams)
│   │   ├── page.tsx            # homepage
│   │   ├── shop/…              # category filter + PDP with variants
│   │   ├── checkout/           # COD checkout (client form → /api/orders)
│   │   ├── story|why|recipes|wholesale|contact
│   │   └── shipping|returns|privacy|terms
│   ├── admin/                  # noindex; root layout → (dashboard)/gate
│   │   ├── login/page.tsx      # outside the gate (no redirect loop)
│   │   ├── actions.ts          # 'use server' — every action re-checks auth
│   │   └── (dashboard)/        # AdminGate → shell → dashboard/orders/products
│   ├── api/orders/route.ts     # POST: zod + server-side price/stock verification
│   └── api/newsletter/route.ts # POST: email validation (ESP hook TODO)
├── components/                 # layout | home | product | cart | checkout | motion | ui
├── lib/
│   ├── db/                     # schema.ts (Drizzle) + singleton client
│   ├── catalog.ts              # cached queries ("use cache" + cacheTag)
│   ├── i18n/                   # config + typed en/ur dictionaries
│   └── admin/auth.ts           # scrypt hashing, session cookie (sha256 at rest)
├── store/                      # zustand: persisted cart, PDP selection
└── proxy.ts                    # locale redirect (/shop → /en/shop), /admin passthrough
```

### Key flows

- **Order flow:** cart (localStorage) → checkout form (client) → `POST /api/orders` validates with Zod, **re-prices every line server-side from the DB**, decrements stock, creates `IRZA-####` order → returns a prebuilt `wa.me` deep link → customer sends it on WhatsApp. COD only.
- **Auth:** scrypt password hash (`salt:hex`), random 32-byte session token stored **hashed** (sha256) in `admin_sessions`, httpOnly + lax cookie, 7-day expiry. Every server action calls `requireAdmin()` because actions are directly POSTable.
- **i18n:** URLs are `/{en|ur}/…`; `proxy.ts` prefixes bare paths; dictionaries are typed (`Dictionary`) so missing keys fail `tsc`. Urdu is RTL with Nastaliq typography (`html[lang=ur]`).
- **Motion:** CSS-only where possible; Framer for reveals/transitions; GSAP ScrollTrigger only for the pinned horizontal process timeline (desktop, `prefers-reduced-motion` respected); Lenis smooth scroll is disabled under reduced motion.

## Deployment (Vercel + Turso)

The app uses libSQL/Turso so it works on serverless platforms without a local writable disk.

1. Create a database at [Turso](https://turso.tech) and copy its URL and auth token.
2. Apply schema and seed data:
   ```bash
   TURSO_DATABASE_URL=libsql://... TURSO_AUTH_TOKEN=... npm run db:migrate
   TURSO_DATABASE_URL=libsql://... TURSO_AUTH_TOKEN=... npm run db:seed
   ```
3. In Vercel → Project Settings → Environment Variables, set:
   - `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`
   - `SITE_URL` (production origin), `SESSION_SECRET` (long random string)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, WhatsApp/contact vars (above)
4. Connect the GitHub repo to Vercel and deploy; add your domain under Settings → Domains.
5. **Backups:** use Turso's backup/export tooling (`turso db export`) on a schedule.

For local development, `DATABASE_URL=file:./data/irza.db` uses a local SQLite-compatible libSQL file with no remote credentials needed.

## QA checklist (mobile)

- [ ] 320–430px: no horizontal scroll on home, shop, PDP, checkout
- [ ] Sticky header + announcement bar don't cover content; mobile menu opens/closes on navigate
- [ ] PDP: variant switch swaps gallery images; add-to-cart opens drawer; quantity stepper works
- [ ] Cart persists across reload (localStorage `irza-cart`); free-shipping progress bar correct
- [ ] Checkout: phone validation (`03XXXXXXXXX`), error states, success screen shows order code + WhatsApp link
- [ ] RTL: `/ur` mirrors layout, noltr bleed; Urdu Nastaliq renders
- [ ] Dark mode toggle persists; no flash of wrong theme on load
- [ ] Reduced-motion: no auto animation, Lenis off
- [ ] Lighthouse mobile ≥ 90 on `/en`, `/en/shop/black-pepper`

## Roadmap / status

Milestones 1–15 of the build plan are implemented: structure, schema/migrations, design system, EN/UR RTL, homepage + nav, shop/PDP, variants, persistent cart, COD checkout, WhatsApp flow, admin auth/dashboard, product & inventory management, order management, tests, deployment docs.

Not yet done (v2): newsletter ESP wiring, payment gateways beyond COD, inventory low-stock alerts, admin order export, CMS-driven recipes.
