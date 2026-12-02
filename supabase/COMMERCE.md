# Derma Delight: Kenya checkout and store admin

The migration adds a private order workflow, server-side prices and inventory reservation, and role-gated store admin. It does not connect a payment gateway or charge customers. Delivery costs are quoted by staff; pickup is coordinated by the store. Admins record payment only after independently verifying it, then manage fulfilment. No Leo’s Shop customer data, accounts, currency, shipping rates or payment credentials are used.

1. Apply migrations only to the dedicated Derma Delight project and confirm the storefront points there. Verify customer sign-up and email confirmation on that project before going live.
2. Let the nominated admin sign in once, verify their account ID in the Auth dashboard, then insert that specific UUID into `public.store_admins` via the project SQL editor. Never let a customer self-assign admin. The admin enters approved KES prices and available stock under Account → Manage store.
3. Agree on payment instructions, delivery coverage/rates and who handles delivery quotes, order confirmations and unpaid reservations. The store must actively review submitted orders. Customers or admins can cancel unpaid orders to release reserved stock. There is no automatic payment reconciliation, refund processing, courier integration, notification email, or reservation expiry in this version.
4. Test in the dedicated project with separate admin and customer accounts. Only after setup is verified, enable requests by updating `public.store_settings.checkout_enabled` to `true` for the singleton row. To pause new requests, set it to `false`. Do not enter live credentials in browser code.

Image assets may still be added via the approved repo paths or the dedicated storage dashboard. The admin edits the image path, not the asset binary.
