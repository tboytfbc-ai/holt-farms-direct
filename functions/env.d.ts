interface Env {
  DB?: D1Database;
  ADMIN_PASSWORD?: string;
  ADMIN_EMAILS?: string;
  SESSION_SECRET?: string;
  RELAY_URL?: string;
  RELAY_SECRET?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  STRIPE_API_BASE?: string;
}
