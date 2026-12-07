import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { brand } from './src/config/brand';

/**
 * Подставляет значения из src/config/brand.ts в index.html
 * (title, description, Open Graph), чтобы название бренда
 * менялось в одном месте.
 */
function brandHtml(): Plugin {
  const tokens: Record<string, string> = {
    NAME: brand.name,
    TITLE: brand.seo.title,
    DESCRIPTION: brand.seo.description,
    SITE_URL: brand.siteUrl.replace(/\/$/, ''),
    OG_IMAGE: `${brand.siteUrl.replace(/\/$/, '')}/${brand.seo.ogImage}`,
    THEME_COLOR: brand.seo.themeColor,
    EMAIL: brand.contacts.email,
  };
  return {
    name: 'brand-html',
    transformIndexHtml(html) {
      return html.replace(/\{\{(\w+)\}\}/g, (m, key: string) => tokens[key] ?? m);
    },
  };
}

export default defineConfig({
  // Относительные пути — сайт работает из любой папки статического хостинга
  base: './',
  plugins: [react(), brandHtml()],
  build: {
    target: 'es2020',
    assetsInlineLimit: 2048,
  },
});
