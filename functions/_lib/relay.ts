const DEFAULT_RELAY =
  "https://script.google.com/macros/s/AKfycbzakW7d4cCia25nhYPIAPNmhFduf5LA15vm1-cJxwzT30aKthbzubWLvrMoZKiSIzzD/exec";

const RELAY_SECRET_PATTERN = /^[0-9a-f]{64}$/;
const RELAY_ID_PATTERN = /^[a-zA-Z0-9-]{1,80}$/;
const MAX_SUBJECT = 150;
const MAX_BODY = 10_000;
const MAX_ENVELOPE = 16_000;

export type RelayEnvelope = {
  payload: string;
  sig: string;
};

export function relayAccepted(status: number, body: string): boolean {
  const trimmed = body.trim();
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as { ok?: unknown };
      if (parsed.ok === false) return false;
      if (parsed.ok === true) return true;
    } catch {
      return false;
    }
  }
  return status >= 200 && status < 400;
}

export function relaySecretReady(secret: string | undefined): secret is string {
  return typeof secret === "string" && RELAY_SECRET_PATTERN.test(secret);
}

function cleanSubject(value: unknown): string {
  const subject = String(value ?? "Holt Farms notification")
    .replace(/[\r\n]+/g, " ")
    .trim();
  return (subject || "Holt Farms notification").slice(0, MAX_SUBJECT);
}

function relayId(payload: Record<string, unknown>): string {
  for (const key of ["orderId", "waitlistId", "id"]) {
    const value = payload[key];
    if (typeof value === "string" && RELAY_ID_PATTERN.test(value)) return value;
  }
  return crypto.randomUUID();
}

function money(value: unknown): string {
  if (typeof value === "number" && Number.isFinite(value)) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
  }
  return String(value ?? "");
}

function formatItem(item: unknown): string {
  if (typeof item === "string") return item;
  if (!item || typeof item !== "object") return String(item ?? "");
  const line = item as Record<string, unknown>;
  const name = String(line.name ?? line.id ?? "Item");
  const qty = line.qty ?? line.lb;
  const unit = line.unitPrice ?? line.pricePerLb ?? line.price;
  const total = line.lineTotal ?? line.total;
  const parts = [name];
  if (qty !== undefined && qty !== null && qty !== "") {
    parts.push(line.kind === "cut" || line.lb !== undefined ? `${qty} lb` : `x${qty}`);
  }
  if (unit !== undefined && unit !== null && unit !== "") parts.push(`${money(unit)} each`);
  if (total !== undefined && total !== null && total !== "") parts.push(money(total));
  if (typeof line.deposit === "number" && line.deposit > 0) parts.push(`deposit ${money(line.deposit)}`);
  return parts.join(" · ");
}

function formatItems(items: unknown): string[] {
  if (typeof items === "string") {
    try {
      return formatItems(JSON.parse(items));
    } catch {
      return items.trim() ? [items] : [];
    }
  }
  if (Array.isArray(items)) return items.map(formatItem);
  if (items && typeof items === "object") {
    const record = items as Record<string, unknown>;
    if (Array.isArray(record.lines)) return formatItems(record.lines);
    const quote = record.quote;
    if (quote && typeof quote === "object" && Array.isArray((quote as { lines?: unknown }).lines)) {
      return formatItems((quote as { lines: unknown[] }).lines);
    }
  }
  return [];
}

function line(label: string, value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value === "boolean") return `${label}: ${value ? "yes" : "no"}`;
  return `${label}: ${String(value)}`;
}

export function formatRelayBody(payload: Record<string, unknown>): string {
  const rows = [
    line("Name", payload.name),
    line("Email", payload.email),
    line("Phone", payload.phone),
    line("ZIP", payload.zip),
    line("Handoff", payload.handoff),
    line("Plan", payload.plan),
    line("Payment status", payload.paymentStatus),
    line("Order", payload.orderId),
    line("Waitlist", payload.waitlistId),
  ];

  const items = formatItems(payload.items);
  if (items.length > 0) {
    rows.push("Items:");
    for (const item of items) rows.push(`- ${item}`);
  }

  const freezer = payload.freezer;
  if (freezer && typeof freezer === "object") {
    const item = freezer as Record<string, unknown>;
    rows.push(
      line(
        "Freezer",
        [item.name, item.sizeCuFt ? `${item.sizeCuFt} cu ft` : "", item.price != null ? money(item.price) : ""]
          .filter(Boolean)
          .join(" · "),
      ),
    );
    if (item.quote === true) rows.push("Freezer quote requested: yes");
  }

  rows.push(
    line("Estimated total", payload.estimatedTotal),
    line("Due at checkout", payload.checkoutDue),
    line("Balance due", payload.balanceDue),
    line("Deposit", payload.deposit ?? payload.depositDue),
    line("Amount paid", payload.amountPaid),
    line("Monthly total", payload.monthlyTotal),
    line("Weight", payload.weightLb !== undefined ? `${payload.weightLb} lb` : undefined),
    line("Billing", payload.billing),
    line("Stripe session", payload.stripeSessionId),
    line("Sign-in link", payload.signInUrl),
    line("Link expires", payload.expiresInMinutes !== undefined ? `${payload.expiresInMinutes} minutes` : undefined),
    line("Notes", payload.notes),
  );

  const text = rows.filter((row): row is string => Boolean(row)).join("\n");
  return text.slice(0, MAX_BODY);
}

export async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function buildRelayEnvelope(
  secret: string,
  payload: Record<string, unknown>,
  nowSeconds = Math.floor(Date.now() / 1000),
): Promise<RelayEnvelope | null> {
  const inner = {
    ts: nowSeconds,
    id: relayId(payload),
    subject: cleanSubject(payload.subject),
    body: formatRelayBody(payload),
  };
  const payloadString = JSON.stringify(inner);
  const envelope: RelayEnvelope = {
    payload: payloadString,
    sig: await hmacSha256Hex(secret, payloadString),
  };
  if (JSON.stringify(envelope).length > MAX_ENVELOPE) return null;
  return envelope;
}

export async function sendRelay(env: Env, payload: Record<string, unknown>): Promise<boolean> {
  if (!relaySecretReady(env.RELAY_SECRET)) {
    console.error("Mail relay secret is missing or invalid");
    return false;
  }

  const url = env.RELAY_URL || DEFAULT_RELAY;
  try {
    const envelope = await buildRelayEnvelope(env.RELAY_SECRET, payload);
    if (!envelope) {
      console.error("Mail relay envelope exceeded the size limit");
      return false;
    }
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(envelope),
      redirect: "follow",
    });
    const body = await response.text();
    const accepted = relayAccepted(response.status, body);
    if (!accepted) {
      console.error("Mail relay rejected the message", response.status, body.slice(0, 180));
    }
    return accepted;
  } catch (error) {
    console.error("Mail relay request failed", error instanceof Error ? error.message : "unknown error");
    return false;
  }
}
