# Chhito Mitho

A full-stack, cross-platform food ordering ecosystem for Customers, Shop Owners, and Admins.
Built as part of a Monorepo containing:
- Mobile App (React Native via Expo)
- Web Dashboard (React via Vite)
- Backend Configurations (Supabase schema and types)

## Features
- **No Rider System:** Shops manually update delivery statuses since they self-manage localized deliveries.
- **Vibrant UI:** Clean, modern "Food Delivery" aesthetics featuring #FF5722 orange and heavy whitespace for a premium look.
- **Dashboards:** Dedicated portals for Shop Owners (live orders, menu management) and Admins (shop approval, statistics).
- **Payment Toggles:** Customers can checkout via COD or Digital Payment (eSewa).

---

## Local Setup Instructions

### Prerequisites
- Node.js installed (v18+)
- A free [Supabase](https://supabase.com/) account
- GitHub account for free deployment

### 1. Database & Authentication Setup
1. Create a new Supabase project.
2. Go to the SQL Editor in Supabase and run the content of `shared-configs/schema.sql` to generate your tables.
3. In Supabase Authentication, enable "Google Provider" for social login.
4. Obtain your `Project URL` and `API Key (anon)`.

### 2. Environment Variables
Create a `.env` file in the `/web` and `/mobile` directory with the following keys:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```
*(For Expo mobile, use `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`)*

### 3. Running the Web Dashboard (React / Vite)
```bash
cd web
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. Running the Mobile App (React Native / Expo)
```bash
cd mobile
npm install
npx expo start
```
Download the Expo Go app on your physical mobile device and scan the generated QR code, or press `i` to launch on a local iOS simulator / `a` for Android Emulator.

---

## Deployment Guide (Free Tier)

### Deploying the Web Dashboard (Vercel or Netlify)
We recommend Vercel for free, seamless GitHub integration:
1. Push this repository to GitHub.
2. Sign in to [Vercel](https://vercel.com/) and click "Add New... Project".
3. Import your GitHub repository.
4. Set the **Framework Preset** to `Vite`.
5. Under Build and Output settings, ensure:
   - Root Directory: `web`
   - Build Command: `npm run build`
   - Output Directory: `dist`
6. Add your Environment Variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
7. Click **Deploy**. Vercel will automatically build and redeploy whenever you push an update to main.

### Mobile App Build
For a true production app, use EAS Build (Expo):
```bash
npx eas build --platform all
```
