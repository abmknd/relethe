/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** SHA-256 (hex) of the demo password. See src/app/screens/demoGate.tsx. */
  readonly VITE_DEMO_PASSWORD_SHA256?: string;
}
