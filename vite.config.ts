import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {randomBytes} from 'node:crypto';
import path from 'path';
import {defineConfig} from 'vite';

// ---------------------------------------------------------------------------
// Content Security Policy (parameters/02_security.md — "Content Security
// Policy"). CSP is enforced exclusively through HTTP response headers, never
// via a <meta> tag (see index.html for the full rationale).
//
// Dev: a nonce is generated once per dev-server start. Vite's `html.cspNonce`
// injects <meta property="csp-nonce" nonce="..."> and stamps nonce="" onto
// every inline <script>/<style>/<link> it emits — including the React Fast
// Refresh preamble injected by @vitejs/plugin-react. The dev CSP header then
// allows that preamble with script-src 'self' 'nonce-<nonce>', so Fast
// Refresh works WITHOUT 'unsafe-inline' and WITHOUT disabling the plugin.
//
// style-src deliberately keeps 'unsafe-inline' and intentionally has NO nonce:
// Vite's CSS HMR injects runtime <style> elements that carry no nonce (Vite
// internals), and per the CSP spec a nonce source expression would make
// 'unsafe-inline' ignored, breaking CSS HMR. Keeping 'unsafe-inline' for
// styles only (never for scripts) is the standard, supported configuration.
//
// Production builds emit only external, hashed bundles (no inline scripts),
// so the production host can use the fully strict `script-src 'self'` with no
// nonce. The production host (Cloud Run) MUST mirror these headers at the
// edge and additionally set frame-ancestors 'none', X-Frame-Options: DENY and
// Strict-Transport-Security (see index.html).
//
// X-Frame-Options / frame-ancestors are intentionally NOT set on the dev
// server so the AI Studio preview (which embeds this server in an iframe over
// HTTP) is never blanked. Frame protection is a production host-edge
// responsibility. upgrade-insecure-requests is omitted so the http dev
// server's HMR websocket is not upgraded to wss (which the dev server does
// not serve).
// ---------------------------------------------------------------------------

function buildCsp(scriptSrc: string): string {
  return [
    `default-src 'self'`,
    `script-src ${scriptSrc}`,
    `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`,
    `font-src 'self' https://fonts.gstatic.com`,
    `img-src 'self' data: blob: https://lh3.googleusercontent.com`,
    `connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com ws://localhost:* wss://localhost:*`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
  ].join('; ');
}

export default defineConfig(({command}) => {
  const isServe = command === 'serve';
  // Dev-only nonce. Generating it here (not at module scope) avoids work and
  // non-determinism during `vite build`, which never uses it.
  const devCspNonce = isServe ? randomBytes(16).toString('base64') : undefined;

  const securityHeaders: Record<string, string> = {
    'Content-Security-Policy': buildCsp(
      devCspNonce ? `'self' 'nonce-${devCspNonce}'` : `'self'`,
    ),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy':
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=(), interest-cohort=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
  };

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    // Dev-only: let Vite stamp the nonce onto the Fast Refresh preamble and
    // emit <meta property="csp-nonce"> so runtime CSS preload links inherit it.
    // Production builds contain no inline scripts, so no nonce is needed.
    html: devCspNonce ? {cspNonce: devCspNonce} : undefined,
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      headers: securityHeaders,
      // Proxy /api to the Express Gemini proxy so the frontend uses same-origin
      // relative URLs in dev (no CORS, no exposed key). VITE_API_BASE_URL can
      // override the target; defaults to the local backend on :3001.
      proxy: {
        '/api': {
          target: process.env.VITE_API_BASE_URL ?? 'http://localhost:3001',
          changeOrigin: true,
        },
      },
    },
  };
});
