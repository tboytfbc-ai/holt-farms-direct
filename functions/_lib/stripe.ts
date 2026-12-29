import { timingSafeEqual } from "./auth";

function toHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hmacHex(secret: string, value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return toHex(signature);
}

export async function verifyStripeSignature(
  rawBody: string,
  header: string | null,
  secret: string,
  toleranceSeconds = 300,
): Promise<boolean> {
  if (!header) return false;
  const parts = Object.fromEntries(
    header.split(",").map((part) => {
      const [key, ...rest] = part.split("=");
      return [key.trim(), rest.join("=")];
    }),
  );
  const timestamp = parts.t;
  const expected = parts.v1;
  if (!timestamp || !expected) return false;
  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > toleranceSeconds) return false;
  const signed = await hmacHex(secret, `${timestamp}.${rawBody}`);
  return timingSafeEqual(signed, expected);
}

export async function signStripePayload(secret: string, rawBody: string, timestamp = Math.floor(Date.now() / 1000)): Promise<string> {
  const signature = await hmacHex(secret, `${timestamp}.${rawBody}`);
  return `t=${timestamp},v1=${signature}`;
}

type CheckoutLine = {
  name: string;
  amountCents: number;
  quantity: number;
};

export async function createCheckoutSession(
  env: Env,
  input: {
    orderId: string;
    email: string;
    origin: string;
    lines: CheckoutLine[];
  },
): Promise<{ id: string; url: string }> {
  if (!env.STRIPE_SECRET_KEY) throw new Error("Stripe is not configured.");
  const base = env.STRIPE_API_BASE || "https://api.stripe.com";
  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("success_url", `${input.origin}/order/success?order=${encodeURIComponent(input.orderId)}`);
  body.set("cancel_url", `${input.origin}/order/cancel?order=${encodeURIComponent(input.orderId)}`);
  body.set("customer_email", input.email);
  body.set("client_reference_id", input.orderId);
  body.set("metadata[order_id]", input.orderId);
  body.append("payment_method_types[]", "card");
  body.append("payment_method_types[]", "us_bank_account");
  input.lines.forEach((line, index) => {
    body.set(`line_items[${index}][quantity]`, String(line.quantity));
    body.set(`line_items[${index}][price_data][currency]`, "usd");
    body.set(`line_items[${index}][price_data][unit_amount]`, String(line.amountCents));
    body.set(`line_items[${index}][price_data][product_data][name]`, line.name);
  });

  const response = await fetch(`${base}/v1/checkout/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  const data = (await response.json()) as { id?: string; url?: string; error?: { message?: string } };
  if (!response.ok || !data.id || !data.url) {
    throw new Error(data.error?.message || "Stripe checkout could not be created.");
  }
  return { id: data.id, url: data.url };
}
