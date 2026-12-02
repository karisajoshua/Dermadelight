# Dedicated Supabase setup

This migration is prepared and locally tested. It has NOT been applied to a hosted project.

Apply only to the new Derma Delight project after inspecting that it is empty. Do not run against an existing unrelated project. Use `supabase link --project-ref <new-ref>` then `supabase db push`, or apply the SQL through the authenticated Supabase migration tool.

The schema includes 22 catalogue entries with null prices, active-only public catalogue reads, owner-only customer profiles, and the public image bucket with browser writes denied. Store admins use Supabase's own dashboard. There is no admin media manager. No orders or payment processing are enabled.

In Authentication settings:

- Set Site URL to the verified production Vercel URL.
- Allow the exact production URL as a redirect. Add localhost only for development. Avoid wildcard preview redirects into a production project.
- Enable email/password and email confirmation. Require a minimum 12-character password. Keep anonymous sign-ins disabled.
- Before opening sign-ups to customers, configure an owned SMTP sender and verify confirmation delivery. The included sender is restricted.

In Storage > dermadelight-assets, use New folder to create each prefix in `scripts/asset-folders.json`. Folders are virtual object prefixes; do not insert fake rows into storage.objects. The dashboard can create its own empty-folder placeholders. Never store private documents in this public image bucket.

Then set the Vercel public environment variables listed in `.env.example`, set `VITE_REQUIRE_SUPABASE=true`, and redeploy. A service-role key is not needed by this storefront and must never enter Vite variables.

Verify hosted RLS, denied anonymous/authenticated writes, the bucket configuration, public image delivery after manual upload, and email sign-in before calling the integration complete. Run Supabase security and performance advisors on that dedicated project after applying the migration.
