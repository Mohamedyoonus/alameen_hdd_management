# Alameen HDD Management — Hard Disk Clone Manager

A single-page app for keeping track of HDD/SSD drives and the clone images saved on them.

Built with Next.js (App Router, JavaScript), Tailwind CSS and Supabase.

## Run on your computer

1. Install packages:

   ```bash
   npm install
   ```

2. Create the database tables: in Supabase open **SQL Editor**, paste everything from
   [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.

3. Create a file named `.env.local` in this folder:

   ```bash
   SUPABASE_URL=https://<your-project-id>.supabase.co
   SUPABASE_SECRET_KEY=sb_secret_...
   ```

   - `SUPABASE_URL`: Supabase → Project Settings → Data API → Project URL
   - `SUPABASE_SECRET_KEY`: Supabase → Project Settings → API Keys → Secret key

   This file is private and is not committed to git.

4. Start the app and open <http://localhost:3000>:

   ```bash
   npm run dev
   ```

## Deploy on Vercel

1. In Vercel choose **Add New → Project** and import this GitHub repository.
2. Under **Environment Variables**, add `SUPABASE_URL` and `SUPABASE_SECRET_KEY`.
3. Click **Deploy**. Every push to `main` deploys again automatically.
