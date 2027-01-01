import { loadCatalog } from "../_lib/catalog";
import { json } from "../_lib/http";
import { sendRelay } from "../_lib/relay";
import { validateWaitlist, type WaitlistInput } from "../../shared/waitlist";

function money(cents: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: WaitlistInput;
  try {
    body = (await request.json()) as WaitlistInput;
  } catch {
    return json({ error: "Invalid waitlist request." }, 400);
  }

  if (body.botField) return json({ ok: true, mode: "ignored" });
  if (!env.DB) return json({ error: "The waitlist is not available right now. Please call us." }, 503);

  const catalog = await loadCatalog(env.DB);
  const valid = validateWaitlist(catalog.cuts, body);
  if ("error" in valid) return json({ error: valid.error }, 400);

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const cuts = catalog.cuts
    .filter((cut) => (valid.cuts[cut.id] ?? 0) > 0)
    .map((cut) => ({ id: cut.id, name: cut.name, lb: valid.cuts[cut.id] ?? 0 }));

  try {
    await env.DB.prepare(
      `INSERT INTO subscription_waitlist (
        id, created_at, name, email, phone, plan, cuts_json, weight_lb, monthly_cents, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        id,
        createdAt,
        valid.name,
        valid.email,
        valid.phone,
        valid.plan,
        JSON.stringify(cuts),
        valid.weightLb,
        valid.monthlyCents,
        valid.notes,
      )
      .run();
  } catch {
    return json({ error: "The waitlist request could not be saved. Please try again or call us." }, 500);
  }

  const planLabel = valid.plan === "commitment" ? "12-month" : "Month-to-month";
  const itemLines = cuts.map((cut) => `${cut.lb} lb ${cut.name}`);
  const monthlyTotal = money(valid.monthlyCents);
  const emailed = await sendRelay(env, {
    subject: "Holt Farms Monthly Box waitlist",
    waitlistId: id,
    orderId: id,
    paymentStatus: "waitlist",
    name: valid.name,
    email: valid.email,
    phone: valid.phone || "(none)",
    zip: "",
    handoff: "pickup",
    plan: planLabel,
    package: "Monthly Box waitlist",
    notes: [
      valid.notes,
      `Plan: ${planLabel}`,
      `Weight: ${valid.weightLb} lb`,
      `Monthly total: ${monthlyTotal}`,
      "Billing is not live yet.",
      itemLines.join(", "),
    ]
      .filter(Boolean)
      .join("\n"),
    items: itemLines,
    weightLb: valid.weightLb,
    monthlyTotal,
    estimatedTotal: monthlyTotal,
    checkoutDue: "$0.00",
    balanceDue: monthlyTotal,
    billing: "not live yet",
    stored: true,
  });

  return json({
    ok: true,
    id,
    emailed,
    message: "You're on the list — we'll reach out before the first box",
  });
};
