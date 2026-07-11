import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    strictPort: true,        // Always use 5173 — never silently fall back to 5174
    host: '0.0.0.0',        // Bind to all interfaces (required for ngrok & Docker)

    // ── Vite 5.x host allowlist ──────────────────────────────────────────────
    // Vite 5 rejects requests whose Host header is not in this list (HTTP 403).
    // ngrok tunnels the request with the ngrok domain in the Host header, so
    // that domain must be explicitly allowed here.
    // '.ngrok-free.dev' covers every free-tier ngrok static/random domain.
    // '.ngrok.io' covers paid ngrok custom domains.
    allowedHosts: 'all',

    // ── CORS ─────────────────────────────────────────────────────────────────
    // Allow the ngrok origin to make cross-origin requests (e.g. API calls
    // that go through the proxy during development via the tunnel).
    cors: true,

    // ── Reverse proxy: forward /api → FastAPI backend ─────────────────────
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false,
      },
    },

    // ── HMR ──────────────────────────────────────────────────────────────────
    // When accessed via ngrok, the browser connects the HMR WebSocket back to
    // the ngrok hostname. Without this, Vite sends ws://localhost:5173 in the
    // injected script — the browser can't reach that through the tunnel.
    hmr: {
      // clientPort: 443 tells the browser WebSocket to connect on port 443
      // (HTTPS) to the public ngrok URL rather than ws://localhost:5173.
      clientPort: 443,
    },
  },
});
