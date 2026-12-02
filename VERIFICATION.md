# Verification — 2 December 2026

- Clean dependency install: `npm ci` passed with the committed lockfile.
- `npm test`: 5 tests passed. Includes direct PostgreSQL execution of the schema/RLS policies in PGlite, asset URL/format tests, and build-environment validation.
- `npm run build`: TypeScript and Vite 6.4.6 production build passed without unresolved-image warnings.
- Build with non-secret fixture Supabase configuration also passed. This fixture build was removed and is not committed or deployed.
- `npm audit --audit-level=moderate`: zero vulnerabilities reported.
- Chromium smoke tests passed on the production output: all 22 catalogue items, collection filters, search, product modal, cart quantity and persistence, Escape dismissal, mobile navigation and disabled checkout. No JavaScript runtime errors occurred.
- No horizontal overflow at widths 360, 390, 760, 768, 820, 1024 and 1440 pixels. Fixed header overflow at 390 pixels and responsive filter wrapping.
- A separate fixture-configured browser run verified the account dialog and that homepage/logo image requests use `/storage/v1/object/public/dermadelight-assets/`. Supabase network responses were mocked for this run. It does not verify hosted Supabase services.
- No images were generated or uploaded. Existing absent images use the brand's existing placeholders/colours.

## Hosted checks still required

Create/verify the separate Supabase account requested by the owner, provision its dedicated project at an approved cost, apply the migration, create Storage folders through the dashboard, run advisors and live RLS tests, configure Auth redirects and an owned SMTP sender, and test email confirmation/sign-in. No hosted database has been modified.

Resolve Vercel authenticated access, import the repository, verify production branch `main`, set the public Supabase variables, deploy, and confirm a READY deployment at its actual production URL. Vercel project creation through the connector returned 403; the cloud browser currently requires sign-in. No successful deployment has been reported.
