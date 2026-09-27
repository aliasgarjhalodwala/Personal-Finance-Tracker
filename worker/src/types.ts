export interface Env {
  DB: D1Database;
  JWT_SECRET: string;
  CORS_ORIGIN?: string;
}

export interface AuthUser {
  id: string;
  email: string;
}
