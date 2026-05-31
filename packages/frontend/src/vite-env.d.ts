/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BACKEND_URL?: string;
  readonly VITE_LANGGRAPH_API_URL?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
