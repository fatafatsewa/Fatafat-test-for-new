# Fatafat Sewa Storefront

A separate Next.js storefront for Fatafat Sewa. It does not modify the existing Laravel production website.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set the Laravel API endpoint and consumer credentials.
4. Run `npm run dev`.

## Live catalog connection

The storefront server route `/api/catalog` calls the existing Laravel endpoints `POST /getallproducts` and `POST /allcategories`. Set these Vercel environment variables before expecting live catalog data:

- `FATAFAT_API_BASE_URL` (API prefix, normally ending in `/api`)
- `FATAFAT_CONSUMER_KEY`
- `FATAFAT_CONSUMER_SECRET`
- Optional `FATAFAT_LANGUAGE_ID` and `NEXT_PUBLIC_IMAGE_BASE_URL`

Never expose consumer credentials with a `NEXT_PUBLIC_` prefix. Checkout, payment, customer accounts, and order submission are not enabled until their request contracts and payment callbacks are verified against the live backend.
