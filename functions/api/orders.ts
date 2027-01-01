import { loadCatalog, dollarsToCents } from "../_lib/catalog";
import { json } from "../_lib/http";
import { sendRelay } from "../_lib/relay";
import { createCheckoutSession } from "../_lib/stripe";
import { quoteOrder, type CartInput } from "../../shared/pricing";

type OrderBody = {
  name?: string;
  email?: string;
  phone?: string;
  zip?: string;
  notes?: string;
  handoff?: "delivery" | "pickup";
  freezer?: boolean;
  products?: { id: string; qty: number }[];
  cuts?: { id: string; lb: number }[];
  botField?: string;
};

function money(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: OrderBody;
  try {
    body = (await request.json()) as OrderBody;
  } catch {
    return json({ error: "Invalid order." }, 400);
  }

  if (body.botField) return json({ ok: true, mode: "ignored" });

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const phone = String(body.phone ?? "").trim();
  const zip = String(body.zip ?? "").trim();
  const notes = String(body.notes ?? "").trim();
  const handoff = body.handoff === "pickup" ? "pickup" : "delivery";

  if (!name || !email || !phone || !/^\d{5}$/.test(zip)) {
    return json({ error: "Name, email, phone, and a 5-digit ZIP are required." }, 400);
  }

  const catalog = await loadCatalog(env.DB);
  const cart: CartInput = {
    products: Array.isArray(body.products) ? body.products : [],
    cuts: Array.isArray(body.cuts) ? body.cuts : [],
    handoff,
    freezer: Boolean(body.freezer),
  };

  let quote;
  try {
    quote = quoteOrder(catalog, cart);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "That order cannot be placed." }, 400);
  }

  const orderId = crypto.randomUUID();
  const paymentsEnabled = Boolean(env.DB && env.STRIPE_SECRET_KEY);
  const checkoutCents = dollarsToCents(quote.checkoutDue);
  const balanceCents = dollarsToCents(quote.balanceDue);
  const estimatedCents = dollarsToCents(quote.orderTotal);
  const itemsJson = JSON.stringify({ cart, quote });

  if (env.DB) {
    try {
      await env.DB.prepare(
        `INSERT INTO orders (
          id, created_at, name, email, phone, zip, notes, handoff, items_json,
          freezer_requested, freezer_quote, estimated_cents, checkout_cents,
          amount_paid_cents, balance_due_cents, payment_status, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 'new')`,
      )
        .bind(
          orderId,
          new Date().toISOString(),
          name,
          email,
          phone,
          zip,
          notes,
          handoff,
          itemsJson,
          cart.freezer ? 1 : 0,
          quote.freezerQuote ? 1 : 0,
          estimatedCents,
          checkoutCents,
          balanceCents,
          paymentsEnabled ? "pending" : "request",
        )
        .run();
    } catch {
      return json({ error: "The order could not be saved. Please try again or call us." }, 500);
    }
  }

  const relayPayload = {
    subject: paymentsEnabled
      ? "Holt Farms order PENDING payment"
      : "Holt Farms order request — arrange payment",
    orderId,
    paymentStatus: paymentsEnabled ? "pending" : "request",
    name,
    email,
    phone,
    zip,
    notes,
    handoff,
    items: quote.lines,
    freezer: quote.freezer
      ? {
          name: quote.freezer.name,
          sizeCuFt: quote.freezer.sizeCuFt,
          price: quote.freezer.price,
          quote: quote.freezerQuote,
        }
      : null,
    checkoutDue: money(checkoutCents),
    balanceDue: money(balanceCents),
    estimatedTotal: money(estimatedCents),
    stored: Boolean(env.DB),
  };

  const emailed = await sendRelay(env, relayPayload);
  if (!emailed) console.error("Order notification was not accepted by the mail relay", orderId);

  if (!paymentsEnabled) {
    return json({
      ok: true,
      mode: "request",
      orderId,
      quote,
      message: "We'll contact you to arrange payment.",
    });
  }

  try {
    const origin = new URL(request.url).origin;
    const session = await createCheckoutSession(env, {
      orderId,
      email,
      origin,
      lines: quote.lines
        .filter((line) => line.checkoutAmount > 0)
        .map((line) => ({
          name:
            line.kind === "share"
              ? `${line.name} deposit`
              : line.kind === "cut"
                ? `${line.name} (${line.qty} lb)`
                : `${line.name} × ${line.qty}`,
          amountCents: dollarsToCents(line.checkoutAmount),
          quantity: 1,
        })),
    });

    if (env.DB) {
      await env.DB.prepare("UPDATE orders SET stripe_session_id = ? WHERE id = ?").bind(session.id, orderId).run();
    }

    return json({
      ok: true,
      mode: "checkout",
      orderId,
      checkoutUrl: session.url,
      quote,
    });
  } catch (error) {
    return json(
      {
        error: error instanceof Error ? error.message : "Checkout could not be started.",
        orderId,
      },
      502,
    );
  }
};
