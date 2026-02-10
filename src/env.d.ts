interface ImportMetaEnv {
  IM_SECRET_KEY: any;
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
