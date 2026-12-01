import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv, type Plugin} from 'vite';

const DEV_API_ROUTES: Record<string, string> = {
  '/api/health': '/api/health.ts',
  '/api/enquiries': '/api/enquiries.ts',
  '/api/newsletter': '/api/newsletter.ts',
  '/api/chat': '/api/chat.ts',
};

const MAX_DEV_BODY_BYTES = 64 * 1024;

function vercelApiDevBridge(): Plugin {
  return {
    name: 'vercel-api-dev-bridge',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url ?? '/';
        const pathname = rawUrl.split('?')[0];
        const modulePath = DEV_API_ROUTES[pathname];
        if (!modulePath) {
          next();
          return;
        }

        try {
          const method = (req.method ?? 'GET').toUpperCase();
          const mod = await server.ssrLoadModule(modulePath);
          const handler = mod[method] as ((request: Request) => Promise<Response> | Response) | undefined;

          if (typeof handler !== 'function') {
            res.statusCode = 405;
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Cache-Control', 'no-store');
            res.end(JSON.stringify({error: 'Method not allowed.'}));
            return;
          }

          let bodyBuffer: Buffer | undefined;
          if (method !== 'GET' && method !== 'HEAD') {
            const chunks: Buffer[] = [];
            let totalBytes = 0;
            for await (const chunk of req) {
              const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
              totalBytes += buf.length;
              if (totalBytes > MAX_DEV_BODY_BYTES) {
                res.statusCode = 413;
                res.setHeader('Content-Type', 'application/json');
                res.setHeader('Cache-Control', 'no-store');
                res.end(JSON.stringify({error: 'Request payload is too large.'}));
                return;
              }
              chunks.push(buf);
            }
            bodyBuffer = Buffer.concat(chunks);
          }

          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (Array.isArray(value)) {
              for (const item of value) headers.append(key, item);
            } else if (typeof value === 'string') {
              headers.set(key, value);
            }
          }

          const origin = `http://${req.headers.host || 'localhost:3000'}`;
          const webRequest = new Request(new URL(rawUrl, origin), {
            method,
            headers,
            body: bodyBuffer ? new Uint8Array(bodyBuffer) : undefined,
          });

          const webResponse = await handler(webRequest);
          res.statusCode = webResponse.status;
          webResponse.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });

          if (!webResponse.body) {
            res.end();
            return;
          }

          const reader = webResponse.body.getReader();
          while (true) {
            const {done, value} = await reader.read();
            if (done) break;
            if (value) {
              res.write(Buffer.from(value));
            }
          }
          res.end();
        } catch {
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({error: 'Internal server error.'}));
          } else {
            res.end();
          }
        }
      });
    },
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      vercelApiDevBridge(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." still resolve cleanly in production builds.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const rootDir = import.meta.dirname;
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      target: 'es2020',
      cssMinify: true,
      modulePreload: {
        polyfill: false,
      },
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('/three/')) return 'vendor-three';
            if (id.includes('/lucide-react/')) return 'vendor-icons';
            if (id.includes('/react/') || id.includes('/react-dom/')) return 'vendor-react';
            return undefined;
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
