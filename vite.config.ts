import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { handleAuthRequest } from './server/authHandler';
import { handleDataRequest } from './server/dataHandler';

function apiDevServerPlugin(): Plugin {
  return {
    name: 'api-dev-server-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url && req.url.startsWith('/api/auth')) {
          const handled = await handleAuthRequest(req, res);
          if (handled) return;
        }
        if (req.url && (req.url.startsWith('/api/db') || req.url.startsWith('/api/storage'))) {
          const handled = await handleDataRequest(req, res);
          if (handled) return;
        }
        next();
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url && req.url.startsWith('/api/auth')) {
          const handled = await handleAuthRequest(req, res);
          if (handled) return;
        }
        if (req.url && (req.url.startsWith('/api/db') || req.url.startsWith('/api/storage'))) {
          const handled = await handleDataRequest(req, res);
          if (handled) return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), apiDevServerPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    host: true,
    fs: {
      deny: ['.env*', 'server/data/**', '**/*.db'],
    },
  },
});
