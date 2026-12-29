const COOKIE = "hf_admin";
const SESSION_MS = 12 * 60 * 60 * 1000;
const MAX_FAILURES = 8;
const WINDOW_MS = 15 * 60 * 1000;

function bytesToBase64(bytes: ArrayBuffer): string {
  const view = new Uint8Array(bytes);
  let binary = "";
  for (const value of view) binary += String.fromCharCode(value);
  return btoa(binary);
}

async function hmac(secret: string, value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return bytesToBase64(signature);
}

export function timingSafeEqual(left: string, right: string): boolean {
  const encoder = new TextEncoder();
  const a = encoder.encode(left);
  const b = encoder.encode(right);
  const length = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < length; i += 1) {
    diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }
  return diff === 0;
}

function cookieSecure(request: Request): boolean {
  return new URL(request.url).protocol === "https:";
}

export function sessionCookie(request: Request, value: string, maxAgeSeconds: number): string {
  const parts = [
    `${COOKIE}=${value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (cookieSecure(request)) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(request: Request): string {
  return sessionCookie(request, "", 0);
}

export async function createSessionValue(secret: string): Promise<string> {
  const expires = Date.now() + SESSION_MS;
  const payload = String(expires);
  const signature = await hmac(secret, payload);
  return `${payload}.${signature}`;
}

export async function readSession(request: Request, secret: string | undefined): Promise<boolean> {
  if (!secret) return false;
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(/(?:^|;\s*)hf_admin=([^;]+)/);
  if (!match) return false;
  const [expires, signature] = decodeURIComponent(match[1]).split(".");
  if (!expires || !signature) return false;
  if (Number(expires) < Date.now()) return false;
  const expected = await hmac(secret, expires);
  return timingSafeEqual(signature, expected);
}

export async function tooManyLogins(db: D1Database | undefined, ip: string): Promise<boolean> {
  if (!db) return false;
  const since = Date.now() - WINDOW_MS;
  await db.prepare("DELETE FROM admin_login_attempts WHERE attempted_at < ?").bind(since).run();
  const row = await db
    .prepare("SELECT COUNT(*) AS count FROM admin_login_attempts WHERE ip = ? AND attempted_at >= ?")
    .bind(ip, since)
    .first<{ count: number }>();
  return (row?.count ?? 0) >= MAX_FAILURES;
}

export async function recordLoginFailure(db: D1Database | undefined, ip: string): Promise<void> {
  if (!db) return;
  await db.prepare("INSERT INTO admin_login_attempts (ip, attempted_at) VALUES (?, ?)").bind(ip, Date.now()).run();
}

export async function clearLoginFailures(db: D1Database | undefined, ip: string): Promise<void> {
  if (!db) return;
  await db.prepare("DELETE FROM admin_login_attempts WHERE ip = ?").bind(ip).run();
}
