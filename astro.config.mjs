import { defineConfig } from 'astro/config';

// Vercel supplies the production address at build time. Once vicsin has its
// own domain, Vercel reports that domain here and nothing needs changing.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export default defineConfig({
  site: host ? `https://${host}` : 'http://localhost:4321',
  trailingSlash: 'ignore',
});
