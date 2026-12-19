import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Social previews need absolute image URLs. On Vercel the production host is known at build time;
// elsewhere set SITE_URL (for example https://pocket.example.com). Without either, relative URLs are kept.
function absoluteSocialUrls() {
  const host = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
  return {
    name: 'absolute-social-urls',
    transformIndexHtml(html) {
      if (!host) return html;
      const base = host.replace(/\/$/, '');
      return html
        .replace(/(content=")\/og-image\.png/g, `$1${base}/og-image.png`)
        .replace('</head>', `    <meta property="og:url" content="${base}/" />\n    <link rel="canonical" href="${base}/" />\n  </head>`);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), absoluteSocialUrls()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
