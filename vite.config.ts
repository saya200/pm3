import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { SUBJECTS } from './src/constants';
import { buildIcs } from './src/lib/ics';
// @ts-expect-error — سكربت JS بسيط بدون تعريفات أنواع
import { loadEnvFiles, getSlug, DEV_SLUG } from './scripts/env.mjs';

const env = loadEnvFiles();
const slug: string = getSlug(env);
if (process.env.GITHUB_ACTIONS && process.env.npm_lifecycle_event === 'build' && slug === DEV_SLUG) {
  throw new Error('SECTION_SLUG غير مضبوط في أسرار GitHub (Settings → Secrets and variables → Actions)');
}
const basePath = (env.BASE_PATH || '/').replace(/\/?$/, '/');

/** calendar/all.ics وملف لكل مادة — من مواعيد SUBJECTS، في التطوير والبناء */
function examCalendars(): Plugin {
  const files = new Map<string, string>([['calendar/all.ics', buildIcs([...SUBJECTS])]]);
  for (const s of SUBJECTS) files.set(`calendar/${s.id}.ics`, buildIcs([s]));
  return {
    name: 'exam-calendars',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0] ?? '';
        const body = files.get(path.slice(path.lastIndexOf('calendar/')));
        if (!body) return next();
        res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
        res.end(body);
      });
    },
    generateBundle() {
      for (const [fileName, source] of files) this.emitFile({ type: 'asset', fileName, source });
    },
  };
}

// التطبيق يُبنى داخل مسار الشعبة العشوائي: <BASE_PATH>s/<slug>/
export default defineConfig({
  base: `${basePath}s/${slug}/`,
  plugins: [react(), examCalendars()],
  define: {
    __SECTION_SLUG__: JSON.stringify(slug),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  build: {
    outDir: `dist/s/${slug}`,
    emptyOutDir: true,
    chunkSizeWarningLimit: 1200,
  },
  server: { port: 5173, host: '127.0.0.1' },
  preview: { port: 4173, host: '127.0.0.1' },
});
