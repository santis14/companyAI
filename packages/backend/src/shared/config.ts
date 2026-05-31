import "dotenv/config";

/** Lee una env var obligatoria; lanza si falta (falla rápido al arrancar). */
function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Falta la variable de entorno requerida: ${name}`);
  return v;
}

export const config = {
  port: Number(process.env.BACKEND_PORT ?? 2024),

  databaseUrl: required("DATABASE_URL"),

  mcp: {
    postgresUrl: process.env.MCP_POSTGRES_URL ?? "http://postgres-mcp:8000/sse",
  },

  gemini: {
    apiKey: required("GOOGLE_API_KEY"),
    model: process.env.GEMINI_MODEL ?? "gemini-2.0-flash",
  },

  auth: {
    jwtSecret: required("JWT_SECRET"),
    expiresIn: process.env.JWT_EXPIRES_IN ?? "12h",
  },

  langsmith: {
    tracing: (process.env.LANGCHAIN_TRACING_V2 ?? "false") === "true",
    project: process.env.LANGCHAIN_PROJECT ?? "company-ai",
  },
} as const;
