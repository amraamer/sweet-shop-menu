# Completely Free QR Code Food Menu System 🍽️📱

A production-ready, mobile-first **Digital QR Code Food Menu System** designed for restaurants, cafés, food trucks, and bakeries using **100% free-tier services**.

No custom domain, paid VPS, or paid APIs required! Works on default `*.vercel.app` domain.

---

## 🌟 Key Features

- 📱 **Mobile-First Customer Menu** (`/r/[slug]`): Zomato/Swiggy-style modern UI with sticky category tabs, instant dish search, and Veg/Non-Veg filter toggles.
- ⚡ **Instant Live Updates**: Prices, new items, and "Sold Out" status update immediately when changed in admin — **no QR re-printing required!**
- 🖼️ **Image Uploads**: Upload food photos directly to Supabase Storage (`menu-images`) with max size 2MB validation and instant preview.
- 🖨️ **QR Code Generator & Print Flyer** (`/admin/qr`): Export high-resolution PNG, vector SVG, or print stylish table stand flyers.
- 🔒 **Admin Portal** (`/admin`): Complete CRUD dashboard for Restaurant settings, Categories, Menu Items, and QR Code generation.
- 💰 **100% Free**: Powered by Next.js 15, Supabase Free Tier, and Vercel Free Hosting.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, Lucide Icons
- **Backend / Database**: Supabase PostgreSQL + Row Level Security (RLS)
- **Authentication**: Supabase Auth (Email & Password)
- **Image Storage**: Supabase Storage (`menu-images` bucket)
- **QR Code Generation**: `qrcode` npm package
- **Hosting**: Vercel Free Tier (`*.vercel.app`)

---

## 🚀 Step-by-Step Setup Guide

Follow these simple instructions to set up and deploy your own live menu system in under 10 minutes.

### 1️⃣ Step 1: Supabase Setup (Database & Storage)

1. Sign up for a free account at [supabase.com](https://supabase.com).
2. Click **New Project**, select your organization, give it a name (e.g. `qr-food-menu`), set a database password, and choose your region.
3. Once the database is ready, go to the **SQL Editor** tab in the left navigation sidebar.
4. Open the files located in `supabase/migrations/` inside this project:
   - Copy & paste `supabase/migrations/01_schema.sql` into the SQL Editor and click **Run**.
   - Copy & paste `supabase/migrations/02_rls.sql` into the SQL Editor and click **Run**.
   - Copy & paste `supabase/migrations/03_storage.sql` into the SQL Editor and click **Run**.
5. Copy & paste `supabase/seed.sql` into the SQL Editor and click **Run** to generate the demo restaurant (`demo-cafe`) with sample food items and photos.
6. Retrieve API Keys:
   - Go to **Project Settings** (gear icon) → **API**.
   - Copy your **Project URL** and **`anon` public key**.

---

### 2️⃣ Step 2: Local Development Setup

1. Clone or download this project folder.
2. Open terminal in the project directory and install dependencies:
   ```bash
   npm install
   ```
3. Create `.env.local` file in the project root:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```
4. Start the local server:
   ```bash
   npm run dev
   ```
5. Open your browser:
   - Public Customer Menu Demo: `http://localhost:3000/r/demo-cafe`
   - Admin Login: `http://localhost:3000/admin/login`

---

### 3️⃣ Step 3: Admin Account Creation

To sign in to `/admin/login`:
1. In your Supabase Dashboard, go to **Authentication** → **Users**.
2. Click **Add User** → **Create User**.
3. Enter your restaurant admin email and password.
4. You can now log into `/admin/login` with those credentials!

---

### 4️⃣ Step 4: Free Vercel Deployment

1. Push this project code to a new repository on [GitHub](https://github.com).
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
3. Click **Add New** → **Project**, and import your repository.
4. In the **Environment Variables** section, add:
   - `NEXT_PUBLIC_SUPABASE_URL`: *(Your Supabase URL)*
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: *(Your Supabase anon key)*
   - `NEXT_PUBLIC_APP_URL`: `https://YOUR-APP-NAME.vercel.app`
5. Click **Deploy**.
6. Once deployed, Vercel will grant you a free live domain URL like:
   `https://foodmenu-demo.vercel.app`

---

## 📱 Final QR Code Flow

1. Open `/admin/qr` in your admin dashboard.
2. Download the high-resolution QR code (PNG or SVG) or click **Print Table Stand Flyer**.
3. Place printed flyers on your restaurant tables.
4. When customers scan the QR code using any Android or iPhone camera, it automatically opens:
   `https://YOUR-APP-NAME.vercel.app/r/demo-cafe`
5. Customers immediately view your live, mobile-optimized digital menu!

---

## 📂 Project Structure

```text
app/
  admin/
    categories/     # Manage menu categories
    dashboard/      # Restaurant overview & stats
    items/           # CRUD menu items with image upload
    login/          # Supabase auth login
    qr/             # Dynamic QR code & flyer printer
    restaurant/     # Edit restaurant profile & currency
  r/
    [slug]/         # Customer mobile-first live menu
  globals.css       # Tailwind directives & CSS animations
  layout.tsx        # Root HTML & metadata
  page.tsx          # Marketing home page

components/
  admin/            # Admin layout sidebar & drawers
  menu/             # Customer menu cards, search bar, header
  ui/               # Reusable ImageUpload with Supabase Storage

lib/
  supabase/         # Supabase client & server instances
  qr.ts             # QRCode utility generator (PNG/SVG)
  types.ts          # TypeScript data interfaces
  utils.ts          # Class merging & currency formatting

supabase/
  migrations/       # Database SQL schema, RLS policies, storage bucket
  seed.sql          # Seed data script for Demo Cafe
```

---

## 📄 License

MIT License — 100% Free to use for personal or commercial restaurant projects.
