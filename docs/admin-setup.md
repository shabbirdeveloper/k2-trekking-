# K2 admin dashboard

Open `/admin/` on the Next.js site. The dashboard is separate from the public menus and sitemap. It uses the same Supabase project as the public enquiry form.

## First setup

1. In the intended Supabase project, apply the migrations in `supabase/migrations` in filename order. Skip any already applied. Apply the blog and enquiries migration, then the admin workspace migration, then the booking status migration.
2. Create a confirmed email and password account in Supabase Authentication → Users. Copy its user ID. Use a dedicated account for each staff member.
3. In the project's SQL editor, replace the placeholder with that account's UUID and run the following statement as a database operator.

```sql
insert into public.k2_admins (user_id)
values ('<auth-user-uuid>'::uuid)
on conflict do nothing;
```

4. In Vercel, set `NEXT_PUBLIC_SUPABASE_URL` to the project's HTTPS URL and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to its `sb_publishable_` key in the intended environment. These values are public. Never put a password, secret key or service-role key in the client or repository.
5. Deploy the Next.js build with those settings. Open `/admin/`, sign in and verify access. Test an unlisted account separately. It should have no access to private records.

To revoke access, replace the placeholder and run this in the project's SQL editor.

```sql
delete from public.k2_admins where user_id = '<auth-user-uuid>'::uuid;
```

## Booking notifications

Set these server-only variables in Vercel Production and redeploy.

- `GMAIL_USER` is the Gmail address sending the notifications.
- `GMAIL_APP_PASSWORD` is that account's Google app password. Keep it out of source control.
- `MAIL_TO` selects one Gmail inbox. Leaving it blank sends notifications to the sender's inbox.

The older `K2_GMAIL_ADDRESS` and `K2_GMAIL_APP_PASSWORD` pair takes precedence if either value is set. Remove both when switching to the new names.

Check a test enquiry in Admin → Bookings and look for “New trip enquiry” followed by the tour and reference in the destination inbox. A successful admin save alone does not confirm mail delivery.

## Daily use

- **Blog posts** — The original site articles open in a new tab and are read-only here. New dashboard posts have a fixed URL slug. Save a draft, preview it and select the publication checkbox when ready. Saving a published post with that checkbox cleared returns it to draft.
- **Departures** — Enter confirmed dates, a USD price per person, seat count and availability expiry. To change the trip or start date, remove and recreate the departure. Repository-managed dates are maintained separately.
- **Bookings** — Website booking requests start as New. Search the latest 200 requests and mark them Contacted, Confirmed, Cancelled or Closed. Overview and Bookings refresh every 30 seconds while visible. A status change records a staff decision only. It does not send email, take payment or change seat availability.
- **Delivery** — With Supabase connected, submitting a booking request saves it first. If Gmail is configured, the server then attempts a notification. A failed notification leaves the booking in the dashboard. With only Gmail configured, direct email still works but no database record is created. Drafts, external email, and WhatsApp messages are not imported.
- **Publishing** — Changes to the inbox take effect in Supabase immediately. The public site is a static export. Rebuild and deploy after changing posts or departure dates, including removals. Check the public page afterward.
- **Sign out** — Sessions are held in memory. Reloading the dashboard requires a fresh sign-in.

## Local preview

Without both Supabase settings configured, use a local build with neither setting defined. Visit `/admin/` on localhost or a loopback address. Local drafts and departures remain in that browser on that origin. They are not uploaded or migrated automatically. Use sample contact details and choose Save test booking on the contact form. Check Bookings in the same browser and origin, then use Clear test bookings. Local test bookings stay in browser storage until cleared. A deployment without Supabase settings shows an unavailable sign-in screen.
