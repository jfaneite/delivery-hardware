# 🚀 Deployment Guide: Delivery Calculator

This guide walks you through the manual steps required to deploy your new **Next.js Delivery Calculator** to Vercel and how to configure the Google Maps API.

## Step 1: Create a GitHub Repository

1. Go to [GitHub](https://github.com/new) and create a new private repository (e.g., `delivery-calculator`).
2. Push your localized code to GitHub:
   ```bash
   cd delivery-web
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/delivery-calculator.git
   git push -u origin main
   ```

## Step 2: Get a Google Maps API Key

We need access to **Places API** (for address autocomplete) and **Distance Matrix API** (for calculating distance/time).

1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new Project (or select an existing one).
3. Go to **APIs & Services > Library**.
4. Enable **Places API (New)** and **Distance Matrix API**. (You might also want to enable **Geocoding API**).
5. Go to **APIs & Services > Credentials**.
6. Click **Create Credentials > API Key**.
7. Copy this API Key. 

*Optional but Recommended:* Edit the API Key to restrict it to your Vercel domain later, so others can't use your key. For now, we will put it in Vercel as an environment variable.

## Step 3: Deploy to Vercel

Vercel makes deploying Next.js apps incredibly simple.

1. Create a free account at [Vercel](https://vercel.com/) (log in with your GitHub account).
2. Go to your Dashboard and click **Add New... > Project**.
3. Import the `delivery-calculator` repository you just created.
4. Leave the Framework Preset as `Next.js`.
5. Under **Environment Variables**, add the following variable:
   - **Name**: `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
   - **Value**: *(Paste the Google Maps API Key from Step 2)*
6. Click **Deploy**.

Vercel will build and deploy your app. Once finished, it will give you a live URL (e.g., `delivery-calculator.vercel.app`).

## Step 4: The Gas Price Scraping (Already handled!)

The app uses a Next.js Server Route Handler that fetches from public Chilean gasoline data (which doesn't require an API key and is automatically cached via Vercel). 

If you ever need to change the source or add a specific API, you can modify `src/app/api/gas/route.ts`.

## Step 5: Test it out!

Go to your live Vercel URL.
Try typing an address; it should autocomplete via Google Maps. Once both addresses are typed, it should calculate the delivery cost.

> **Note on costs:** Google Maps provides a $200 recurring monthly credit, which is more than enough for thousands of calculations for a small business. Vercel Hobby tier is completely free.
