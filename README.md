# I Love Tools

This Next.js application serves the tool directory at https://shrishabatala.com.np.

## Run locally

Use Node.js 22.13 or later and run `npm ci`, then `npm run dev`. Open http://localhost:3000.

## Deploy

Use a Node.js host with Next.js support. Run `npm ci`, `npm run build` and `npm start`. Point the domain at the host and enable HTTPS. The default public origin is https://shrishabatala.com.np. For another domain, set `NEXT_PUBLIC_SITE_URL` before building. The sitemap, canonical URLs, structured data and AI tool directory use that origin.

## Contact form

The contact page validates entries and submits them directly to Web3Forms using the configured public access key. A successful provider response displays the confirmation. The form does not require a database. The separate legacy /api/contact endpoint still uses PostgreSQL and requires DATABASE_URL and the Drizzle schema.
