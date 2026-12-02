// lib/site.ts
// Website ka base URL. SEO tags (canonical, og:url, og:image) ko poora
// URL chahiye hota hai, isliye yeh ek jagah define kar diya.
// .env mein add karo:  NEXT_PUBLIC_SITE_URL="https://www.aristo.in"
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/$/, ""); // end ka "/" hata do

export const SITE_NAME = "Aristo Real Estate Consultants";
