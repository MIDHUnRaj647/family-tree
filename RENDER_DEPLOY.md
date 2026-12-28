# Deploying Aalayam - The family tree on Render

This repository is pre-configured with [`render.yaml`](./render.yaml) for **Render** (Node.js Web Service + Managed PostgreSQL).

## 1. Deploy Backend & PostgreSQL on Render

1. Push this repository to GitHub (`.env`, `data/`, and `node_modules/` are ignored by `.gitignore`).
2. In the **Render Dashboard**, click **New → Blueprint** and select your GitHub repository.
   - Render will automatically create the **`aalayam-family-tree`** Node web service and the **`aalayam-db`** PostgreSQL database, and wire `DATABASE_URL` automatically.
3. Wait for the first deploy to finish, then open your Render URL (e.g. `https://aalayam-family-tree.onrender.com/api/health`) to verify `{"ok":true,"client":"postgres"}`.

## 2. Connect Your Custom Subdomain (`aalayam.midhunmoorthiyedam.in`)

1. In Render → **Settings → Custom Domains**, add `aalayam.midhunmoorthiyedam.in`.
2. In your DNS provider for `midhunmoorthiyedam.in`, add the **CNAME** record Render displays.
3. In Render → **Environment**, set:
   - `APP_ORIGIN` = `https://aalayam.midhunmoorthiyedam.in`

## 3. Enable Email, Google Sign-In, Stripe & Ads (Render Environment)

| Feature | Required Render Environment Variables |
|---|---|
| **Email Verification** | `RESEND_API_KEY`, `MAIL_FROM` |
| **Google Sign-In** | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` *(Callback URL: `https://aalayam.midhunmoorthiyedam.in/api/auth/google/callback`)* |
| **Stripe Premium** | `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET` *(Webhook: `https://aalayam.midhunmoorthiyedam.in/api/stripe-webhook`)* |
| **Web AdSense** | `ADSENSE_CLIENT`, `ADSENSE_SLOT` *(optional: place `ads.txt` in `public/ads.txt`)* |
| **Android AdMob** | `ADMOB_BANNER_ID`, `ADMOB_INTERSTITIAL_ID`, `ADMOB_TESTING=false` |

## 4. Connect the Android App to Render

1. Open `capacitor.config.json` and add `"url": "https://aalayam.midhunmoorthiyedam.in"` inside `"server"`:
   ```json
   "server": {
     "url": "https://aalayam.midhunmoorthiyedam.in",
     "androidScheme": "https",
     "iosScheme": "capacitor"
   }
   ```
2. Update `com.google.android.gms.ads.APPLICATION_ID` in `android/app/src/main/AndroidManifest.xml` with your production AdMob App ID, and remove `android:usesCleartextTraffic="true"`.
3. Sync and open in Android Studio:
   ```bash
   npm run cap:sync:android
   npm run cap:open
   ```
4. Build a signed **Android App Bundle (`.aab`)** in Android Studio and upload to Google Play Console.
