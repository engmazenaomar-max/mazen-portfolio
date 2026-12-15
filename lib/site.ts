// Works automatically on Vercel even before you buy a domain; override with NEXT_PUBLIC_SITE_URL once you have one.
export const site = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
