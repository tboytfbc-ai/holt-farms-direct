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

  await sendRelay(env, {
    subject: "Holt Farms Monthly Box waitlist",
    waitlistId: id,
    name: valid.name,
    email: valid.email,
    phone: valid.phone || "(none)",
    plan: valid.plan === "commitment" ? "12-month" : "Month-to-month",
    notes: valid.notes,
    items: cuts.map((cut) => `${cut.lb} lb ${cut.name}`),
    weightLb: valid.weightLb,
    monthlyTotal: money(valid.monthlyCents),
    billing: "not live yet",
  });

  return json({
    ok: true,
    id,
    message: "You're on the list — we'll reach out before the first box",
  });
};
