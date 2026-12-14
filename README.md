# VTS Interiors — website

A photo-portfolio website for VTS Interiors. Visitors browse work by category
and every "Order" / "Get Quote" button leads to **WhatsApp**. The owner
(Dickson) signs in to add categories, upload photos, see quotation requests,
and edit contact + social links.

Stack: React + Vite · Node serverless (Vercel) · Neon (Postgres) · Cloudinary
(photos). Everything runs on **free tiers**.

---

## 1. Create the three free accounts

- **Neon** (database) — <https://neon.tech> → new project → copy the **pooled**
  connection string (`postgresql://…`).
- **Cloudinary** (photo hosting) — <https://cloudinary.com> → from the dashboard
  copy **Cloud name**, **API Key**, **API Secret**.
- **Vercel** (hosting) — <https://vercel.com> (sign in with GitHub).

## 2. Set up the database (no blocked ports — do it in Neon's web editor)

Open **Neon → SQL Editor**, paste the whole of **`neon-setup.sql`** (edit the
email + password in the last block first), and click **Run**. That creates the
tables and the owner login. Done.

## 3. Put the code on GitHub, then Vercel

1. Push this folder to a new GitHub repo.
2. Vercel → **Add New → Project → import the repo** (framework = Vite, auto).
3. Add **Environment Variables**:
   - `DATABASE_URL` = your Neon string
   - `JWT_SECRET` = a long random string (`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
4. **Deploy.** The site is live at the Vercel URL. Add a custom domain later in
   Vercel → Settings → Domains.

## 4. Local development (optional)

```bash
npm install
cp .env.example .env.local      # fill in the values
npm run db:init                 # if your network can reach Neon on port 5432
npm run admin:create            # create the owner login
# two terminals:
npm run dev:api
npm run dev                     # http://localhost:5173
```

> If your network blocks the database port (5432), skip `db:init` /
> `admin:create` and use the Neon web editor (step 2) instead.

---

## How the client uses it

- **Add a service**: Admin → **Categories** → type a name (Interiors, Wardrobes,
  Kitchen Cabinets, Roofing…) → Add.
- **Upload photos**: Admin → **Photos** → pick the category → **Upload photos**
  (select several at once). They appear in the gallery instantly.
- **Quotation requests**: when a visitor fills the "Get a free quote" form it
  lands in **Admin → Enquiries** with their WhatsApp number — tap **Reply on
  WhatsApp** to send the quote/invoice.
- **Contact & socials**: Admin → **Settings** — the WhatsApp number there powers
  every "Order" button on the site.

## Notes

- Visitors contacting the business on WhatsApp is free (wa.me links).
- The site does not auto-send messages; Dickson replies from his own WhatsApp
  (he gets the customer's number). Auto-sending quotes/invoices would need the
  paid WhatsApp Business API — can be added later.
