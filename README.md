# Shuddh Doodh Seva — Dairy Management

Gujarati-first, mobile-friendly dairy manager for supplier collection and customer delivery.

## Features
- Supplier/customer directory; AM/PM purchase and sales entries
- Cow/buffalo milk, litres, fat, rate and amount
- Monthly bills, payment records, dashboard and CSV/JSON backup
- Optional multi-device cloud sync using Supabase Auth + Postgres Row Level Security

## Enable multi-device sync
1. Create a project at https://supabase.com/.
2. Open SQL Editor and run the complete contents of supabase-schema.sql.
3. In Supabase Project Settings → API, copy the Project URL and the publishable key (or legacy anon key).
4. Open the app → Cloud Sync tab. Paste URL/key and choose નવું એકાઉન્ટ બનાવો. If email confirmation is enabled, verify the email, then Login.
5. Repeat the same URL/key and login on each device. Entries saved in the app sync to that account.

Never paste a Supabase service_role/secret key into the browser or commit it to GitHub. The SQL enables Row Level Security so authenticated users can only access their own row.

## Publish as a website
GitHub repository Settings → Pages → Deploy from branch → main → /(root). Open the Pages URL on mobile or desktop.

## Important limitations
- Cloud sync stores one JSON data record per account. Use one business account and share its login only with trusted staff.
- Saves sync automatically after login; the Sync button pushes this device's data. Simultaneous edits on different devices can overwrite each other. This is not yet a production-grade concurrent multi-user system.
- Keep regular CSV/JSON backups. A production rollout should add staff roles, audit history, conflict handling, password recovery, and tested backups.
