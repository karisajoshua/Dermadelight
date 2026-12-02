# Derma Delight

Responsive React/TypeScript/Vite storefront for Derma Delight, Ruiru, Kenya. Approved burgundy, gold and cream layout; Adults, Kids and Beard Care collections; 22 catalogue preview entries; search, product details and a local shopping bag.

## Development

Node.js 22 or later (Node 24 recommended).

```sh
npm ci
npm test
npm run build
npm run dev
```

Dependencies and lockfile are committed. Vite uses SWC to avoid the unavailable Babel transitive versions encountered during the audit. The build validates public Supabase configuration and fails if a private key or partial configuration is provided. Local cart storage failures no longer crash the page.

## Supabase and images

See [IMAGE_ASSETS.md](IMAGE_ASSETS.md) for all 28 image slots and exact upload locations. Images are read directly from the `dermadelight-assets` bucket when `VITE_SUPABASE_URL` is configured. PNG, WebP and JPEG are supported. Without configuration, the site retains its original local-image/placeholder preview.

See [supabase/README.md](supabase/README.md) for the migration, RLS, email authentication and dashboard folder setup. Authentication and the published catalogue are wired to Supabase, and become active only when both public variables are configured. Local tests cover asset URLs and actual PostgreSQL RLS execution using PGlite with mocked Supabase-owned auth/storage schemas; they do not replace verification on a hosted project.

## Vercel deployment

Import only `karisajoshua/Dermadelight` into the intended Vercel team. Framework: Vite; production branch: `main`; root: repository root; install: `npm ci`; build: `npm run build`; output: `dist`; Node: 24.x. `vercel.json` records the build settings and response headers. The Git integration must be verified after importing so every push to main creates a production deployment.

After the dedicated Supabase project is ready, configure these only in the Derma Delight Vercel project:

| Variable | Value | Scope |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Dedicated project's HTTPS URL | Production |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Its `sb_publishable_...` key | Production |
| `VITE_REQUIRE_SUPABASE` | `true` | Production |

These public variables are bundled into the frontend by design. Never add a service-role key, secret key, database password or payment secret to `VITE_` variables. No private backend credential is needed for the current storefront. Use a separate project for previews that need database access; otherwise keep them as disconnected previews. Redeploy after changing environment variables.

## Current hosted setup blockers

- Supabase quoted a new free project at $0/month, then rejected creation because the requested organisation already has two active free projects. The user requested a separate account; sign-up and email verification must be completed by the account owner.
- Vercel connector project creation returned 403 permission denied. No Vercel CLI credentials are available in this environment. The authorised cloud browser reached Vercel sign-in; deployment needs authenticated access.
- No dedicated hosted project, bucket, environment variables or successful Vercel deployment has been verified yet. Existing unrelated projects/databases were not modified.

## Before commercial launch

Product prices, sizes, final claims and imagery need approval. Checkout, payment processing, order management and delivery integrations are not implemented and checkout remains disabled. Customer email verification must be tested with an owned SMTP sender before public sign-up. No admin media manager was added.
