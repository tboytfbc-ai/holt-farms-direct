import { json } from "../_lib/http";
import { sendRelay } from "../_lib/relay";
import { verifyStripeSignature } from "../_lib/stripe";

type StripeEvent = {
  type?: string;
  data?: {
    object?: {
      id?: string;
      client_reference_id?: string;
      metadata?: { order_id?: string };
      amount_total?: number;
      payment_status?: string;
    };
  };
};

function money(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

async function markPaid(env: Env, session: NonNullable<StripeEvent["data"]>["object"], paymentStatus: string) {
  if (!env.DB || !session) return;
  const orderId = session.metadata?.order_id || session.client_reference_id;
  if (!orderId) return;
  const order = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(orderId).first<{
    id: string;
    name: string;
    email: string;
    phone: string;
    zip: string;
    notes: string;
    handoff: string;
    items_json: string;
    checkout_cents: number;
    balance_due_cents: number;
    estimated_cents: number;
    payment_status: string;
  }>();
  if (!order) return;
  if (order.payment_status === "paid" || order.payment_status === "balance_paid") return;

  const amountPaid = session.amount_total ?? order.checkout_cents;
  await env.DB.prepare(
    `UPDATE orders
     SET payment_status = ?, amount_paid_cents = ?, stripe_session_id = COALESCE(?, stripe_session_id)
     WHERE id = ?`,
  )
    .bind(paymentStatus, amountPaid, session.id ?? null, orderId)
    .run();

  await sendRelay(env, {
    subject: paymentStatus === "paid" ? "Holt Farms order PAID" : "Holt Farms order payment update",
    orderId,
    paymentStatus,
    stripeSessionId: session.id ?? "",
    amountPaid: money(amountPaid),
    balanceDue: money(order.balance_due_cents),
    estimatedTotal: money(order.estimated_cents),
    name: order.name,
    email: order.email,
    phone: order.phone,
    zip: order.zip,
    notes: order.notes,
    handoff: order.handoff,
    items: order.items_json,
  });
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.STRIPE_WEBHOOK_SECRET) return json({ error: "Webhook secret is not configured." }, 500);
  const rawBody = await request.text();
  const valid = await verifyStripeSignature(rawBody, request.headers.get("stripe-signature"), env.STRIPE_WEBHOOK_SECRET);
  if (!valid) return json({ error: "Invalid Stripe signature." }, 400);

  let event: StripeEvent;
  try {
    event = JSON.parse(rawBody) as StripeEvent;
  } catch {
    return json({ error: "Invalid webhook payload." }, 400);
  }

  const session = event.data?.object;
  if (event.type === "checkout.session.completed") {
    const paid = session?.payment_status === "paid";
    await markPaid(env, session, paid ? "paid" : "processing");
  } else if (event.type === "checkout.session.async_payment_succeeded") {
    await markPaid(env, session, "paid");
  } else if (event.type === "checkout.session.async_payment_failed") {
    if (env.DB && session) {
      const orderId = session.metadata?.order_id || session.client_reference_id;
      if (orderId) {
        await env.DB.prepare("UPDATE orders SET payment_status = ? WHERE id = ?").bind("failed", orderId).run();
        await sendRelay(env, {
          subject: "Holt Farms order payment FAILED",
          orderId,
          paymentStatus: "failed",
          stripeSessionId: session.id ?? "",
        });
      }
    }
  }

  return json({ received: true });
};
