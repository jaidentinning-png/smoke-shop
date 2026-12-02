# Jai's Vape Shop

A Next.js storefront for vapes, pods, and accessories, with customer accounts, product and inventory management, order tracking, and Stripe checkout.

## Run locally

### Requirements

- Node.js 20.9 or later and npm
- PostgreSQL (local or hosted)
- A Supabase project and Stripe test credentials

### 1. Install and configure

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local` and add:

- **Supabase**: set the project URL, anon key, service role key, and database connection strings from your Supabase project.
- **Stripe**: use a Stripe test secret key (`sk_test_...`) for local testing.

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DATABASE_URL=
DIRECT_URL=
STRIPE_API_KEY=
NEXT_PUBLIC_FRONTEND_STORE_URL=http://localhost:3000
```

Use the Supabase **Transaction pooler** URL (port `6543`) for `DATABASE_URL` and include `pgbouncer=true`. Set `DIRECT_URL` to the **Session pooler** URL (port `5432`) for migrations.

Keep `.env.local` private; never commit service keys.

### 2. Create the database tables

Run the Prisma migrations against Supabase:

```bash
npx prisma generate
npx prisma migrate deploy
```

In Supabase **Storage**, create a public bucket named `product-images`. Only the server-side service role can upload to it; keep that key private. In **Authentication → URL Configuration**, set the local site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` as a redirect URL.

### 3. Start the local site

```bash
npm run dev -- --hostname 0.0.0.0
```

Open [http://localhost:3000](http://localhost:3000). Stop the server with `Ctrl+C`.

## First-time setup and usage

1. Sign up through the site. New accounts are created as customers.
2. To enable the admin tools for your account, run this query in the Supabase **SQL Editor**, using your account email:

   ```sql
   UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';
   ```

3. Sign out and back in, then open **Dashboard → Manage Products** to add products, prices, stock, and images.
4. Customers can browse **Shop**, sign in, save favorites, and place orders. Checkout uses Stripe test mode; use a Stripe test card such as `4242 4242 4242 4242` with any future expiry and any CVC.
5. Admins can update order statuses and review sales from the dashboard.

The storefront and dashboard product lists, customer accounts, and product images use Supabase. Checkout uses Stripe.

## Deploy on Vercel

The app uses Supabase for its PostgreSQL database, sign-in, and image storage. Vercel's function filesystem is temporary, so it isn't used to save data. Stripe handles card checkout.

1. Create a Supabase project and open **Connect**. Copy the **Session pooler** connection string (port `5432`) for migrations, and the **Transaction pooler** connection string (port `6543`) for Vercel. Ensure `pgbouncer=true` is in the transaction-pooler URL.
2. Put the session-pooler URL in `DIRECT_URL` in `.env.local` and run the migrations:

   ```bash
   npx prisma generate
   npx prisma migrate deploy
   ```

3. Import this repository into Vercel and add the following environment variables to the Vercel project:
   - `DATABASE_URL`: Supabase transaction-pooler connection string with `?pgbouncer=true`.
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - `SUPABASE_SERVICE_ROLE_KEY`: server-only Supabase service role key.
   - `STRIPE_API_KEY`: Stripe test key to start with.
   - `NEXT_PUBLIC_FRONTEND_STORE_URL`: the deployed site's canonical HTTPS URL.
4. Deploy from Vercel. When Vercel assigns the production domain, set `NEXT_PUBLIC_FRONTEND_STORE_URL` to that URL in the project settings and redeploy. Keep `DIRECT_URL` local for migrations; the deployed app only needs the pooled `DATABASE_URL`.

Add the deployed site's `/auth/callback` URL to Supabase's allowed redirect URLs. Free plans have usage limits and can change; Stripe deducts processing fees from successful card transactions.
