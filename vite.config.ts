import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const TWV_FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='10' fill='%231b3fd1'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' font-family='Georgia,serif' font-size='40' font-weight='700' fill='%23f3f4f1'%3EV%3C/text%3E%3C/svg%3E";

const TWV_FONTS_LINK =
  '<link href="https://fonts.googleapis.com/css2?family=Abril+Fatface&family=Gaegu:wght@700&family=Libre+Franklin:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&family=Rock+Salt&family=Special+Elite&display=swap" rel="stylesheet" crossorigin="anonymous" />';

function twvBrandHtmlPlugin(isTwv: boolean): Plugin {
  return {
    name: 'twv-brand-html',
    transformIndexHtml(html) {
      if (!isTwv) return html;
      return html
        .replace('<html lang="en" class="dark">', '<html lang="en" data-brand="twv">')
        .replace(
          '<title>2026 AI Wrapped</title>',
          `<title>Make Your Own AI Wrapped — Think with V</title>\n    <meta name="description" content="Turn your ChatGPT or Claude data export into an interactive 17-card year-in-review — 100% browser-local, zero code required." />\n    <link rel="icon" href="${TWV_FAVICON}" />\n    ${TWV_FONTS_LINK}`
        )
        .replace(
          'class="bg-[#0B0B0D] text-[#F5F5F7] antialiased selection:bg-[#1DB954]/30 selection:text-white"',
          'class="twv-body antialiased"'
        );
    },
  };
}

export default defineConfig(() => {
  const isTwv = process.env.VITE_BRAND === 'twv';
  const base = process.env.VITE_BASE_PATH || '/';
  return {
    base,
    plugins: [react(), twvBrandHtmlPlugin(isTwv)],
  };
});
