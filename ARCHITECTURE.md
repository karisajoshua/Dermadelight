# Derma Delight architecture

- React 18 + TypeScript + Vite/SWC; existing responsive design and local shopping bag preserved.
- `src/catalog.ts` supplies the 22-entry pre-launch catalogue. `src/useCatalog.ts` reads active Supabase products when configured, retaining the preview if the service cannot be reached.
- `src/asset-url.ts` constructs direct public Storage URLs in the dedicated `dermadelight-assets` bucket. `src/assets.tsx` handles format fallback and the existing placeholders.
- `src/supabase.ts` uses only public browser configuration. `src/Account.tsx` offers Supabase email/password sign-up, sign-in and sign-out when configured, with email verification and PKCE callback handling.
- The migration prepares products (active-only public SELECT), profiles (owner-only access), and the public image bucket (dashboard-only writes). There is no client write privilege on products and no client role-assignment mechanism.
- `tests/database.test.ts` executes the migration in local PostgreSQL (PGlite), exercising catalogue visibility, owner isolation, and Storage write denials. Hosted auth/storage services still require verification once a dedicated project exists.
- No hosted backend has been provisioned yet because account access is pending; consult README for exact blockers.
- Payments, orders and privileged admin actions are outside the present scaffold. No real checkout is enabled. No Barakaz source or unrelated credentials/data were copied.
