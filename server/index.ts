/**
 * Server entry point. Loads configuration (which validates GEMINI_API_KEY and
 * fails fast) and binds the Express listener.
 */
import { requireGeminiApiKey, SERVER_CONFIG } from './config';
import { buildApp } from './app';

// Fail fast at startup if the critical secret is missing.
requireGeminiApiKey();

const app = buildApp();

app.listen(SERVER_CONFIG.port, () => {
  // Operational information only — never the API key or prompts.
  console.log(`Mission Control Gemini proxy listening on :${SERVER_CONFIG.port}`);
});
