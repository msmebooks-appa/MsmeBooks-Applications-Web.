/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GOOGLE_MAPS_API_KEY: string;
  readonly VITE_CAREERS_FIREBASE_API_KEY: string;
  readonly VITE_PROFESSIONAL_SERVICES_FIREBASE_API_KEY: string;
  readonly VITE_YEAR_END_SERVICE_FIREBASE_API_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
