/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional override for the dev proxy/API base URL. */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
