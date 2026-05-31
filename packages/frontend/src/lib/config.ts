/** URL base del backend (inyectada por Vite en build/dev). */
export const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL ?? "http://localhost:2024";

export const TOKEN_KEY = "company_ai_token";
