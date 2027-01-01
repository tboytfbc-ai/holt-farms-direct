import {
  LOGIN_LINK_MESSAGE,
  SESSION_MAX_AGE_SECONDS,
  clearLoginFailures,
  clearSessionCookie,
  createMagicToken,
  createSessionValue,
  emailAllowed,
  hashToken,
  normalizeEmail,
  readMagicToken,
  readSession,
  recordLoginFailure,
  sessionCookie,
  timingSafeEqual,
  tooManyLogins,
} from "../../_lib/auth";
import { dollarsToCents, loadCatalog } from "../../_lib/catalog";
import { clientIp, json } from "../../_lib/http";
import { sendRelay } from "../../_lib/relay";
import type { CatalogCut, CatalogFreezer, CatalogProduct, ItemStatus } from "../../../shared/catalog";

async function requireAdmin(request: Request, env: Env): Promise<Response | null> {
  const ok = await readSession(request, env.SESSION_SECRET);
  return ok ? null : json({ error: "Unauthorized" }, 401);
}

function asStatus(value: unknown): ItemStatus {
  return value === "sold_out" || value === "preorder" ? value : "available";
}

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api\/admin\/?/, "");

  if (path === "login-link" && request.method === "POST") {
    const generic = json({ message: LOGIN_LINK_MESSAGE });
    if (!env.SESSION_SECRET || !env.DB) return generic;
    const ip = clientIp(request);
    if (await tooManyLogins(env.DB, ip)) return generic;
    await recordLoginFailure(env.DB, ip);
    const body = (await request.json().catch(() => ({}))) as { email?: string };
    const email = normalizeEmail(String(body.email ?? ""));
    if (!email || !emailAllowed(email, env.ADMIN_EMAILS)) return generic;

    const { token, expiresAt } = await createMagicToken(env.SESSION_SECRET);
    const tokenHash = await hashToken(token);
    await env.DB.prepare(
      "INSERT INTO admin_login_tokens (token_hash, email, expires_at, used_at, created_at) VALUES (?, ?, ?, NULL, ?)",
    )
      .bind(tokenHash, email, expiresAt, Date.now())
      .run();

    const origin = new URL(request.url).origin;
    const link = `${origin}/api/admin/verify?token=${encodeURIComponent(token)}`;
    await sendRelay(env, {
      subject: "Holt Farms admin sign-in link",
      email,
      signInUrl: link,
      expiresInMinutes: 15,
      notes: `Open this single-use sign-in link within 15 minutes: ${link}`,
    });
    return generic;
  }

  if (path === "verify" && request.method === "GET") {
    const fail = new Response(null, {
      status: 302,
      headers: { Location: "/admin/?signin=invalid" },
    });
    if (!env.SESSION_SECRET || !env.DB) return fail;
    const token = url.searchParams.get("token") ?? "";
    const parsed = await readMagicToken(token, env.SESSION_SECRET);
    if (!parsed) return fail;
    const tokenHash = await hashToken(token);
    const row = await env.DB.prepare(
      "SELECT token_hash, expires_at, used_at FROM admin_login_tokens WHERE token_hash = ?",
    )
      .bind(tokenHash)
      .first<{ token_hash: string; expires_at: number; used_at: number | null }>();
    if (!row || row.used_at || row.expires_at < Date.now()) return fail;
    const consumed = await env.DB.prepare(
      "UPDATE admin_login_tokens SET used_at = ? WHERE token_hash = ? AND used_at IS NULL AND expires_at >= ?",
    )
      .bind(Date.now(), tokenHash, Date.now())
      .run();
    if (!consumed.meta.changes) return fail;
    const session = await createSessionValue(env.SESSION_SECRET);
    return new Response(null, {
      status: 302,
      headers: {
        Location: "/admin/",
        "Set-Cookie": sessionCookie(request, session, SESSION_MAX_AGE_SECONDS),
      },
    });
  }

  if (path === "login" && request.method === "POST") {
    if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
      return json({ error: "Password login is not enabled." }, 404);
    }
    const ip = clientIp(request);
    if (await tooManyLogins(env.DB, ip)) return json({ error: "Too many login attempts. Try again later." }, 429);
    const body = (await request.json().catch(() => ({}))) as { password?: string };
    const password = String(body.password ?? "");
    if (!timingSafeEqual(password, env.ADMIN_PASSWORD)) {
      await recordLoginFailure(env.DB, ip);
      return json({ error: "Wrong password." }, 401);
    }
    await clearLoginFailures(env.DB, ip);
    const session = await createSessionValue(env.SESSION_SECRET);
    return json(
      { ok: true },
      200,
      { "set-cookie": sessionCookie(request, session, SESSION_MAX_AGE_SECONDS) },
    );
  }

  if (path === "logout" && request.method === "POST") {
    return json({ ok: true }, 200, { "set-cookie": clearSessionCookie(request) });
  }

  if (path === "session" && request.method === "GET") {
    const ok = await readSession(request, env.SESSION_SECRET);
    return json({ authenticated: ok, passwordLogin: Boolean(env.ADMIN_PASSWORD) });
  }

  const denied = await requireAdmin(request, env);
  if (denied) return denied;

  if (path === "catalog" && request.method === "GET") {
    return json(await loadCatalog(env.DB));
  }

  if (path === "catalog" && request.method === "PUT") {
    if (!env.DB) return json({ error: "Database is not bound." }, 503);
    const body = (await request.json()) as {
      products?: CatalogProduct[];
      cuts?: CatalogCut[];
      freezers?: CatalogFreezer[];
    };

    if (body.products) {
      const ids = body.products.map((item) => item.id);
      const existing = await env.DB.prepare("SELECT id FROM products").all<{ id: string }>();
      for (const row of existing.results) {
        if (!ids.includes(row.id)) {
          await env.DB.prepare("DELETE FROM products WHERE id = ?").bind(row.id).run();
        }
      }
      for (const product of body.products) {
        await env.DB.prepare(
          `INSERT INTO products (
            id, kind, name, weight_label, price_cents, description, contents_json, cut_mix_json, photo,
            inventory, status, sort_order, deposit_percent, deposit_cents
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            kind = excluded.kind,
            name = excluded.name,
            weight_label = excluded.weight_label,
            price_cents = excluded.price_cents,
            description = excluded.description,
            contents_json = excluded.contents_json,
            cut_mix_json = excluded.cut_mix_json,
            photo = excluded.photo,
            inventory = excluded.inventory,
            status = excluded.status,
            sort_order = excluded.sort_order,
            deposit_percent = excluded.deposit_percent,
            deposit_cents = excluded.deposit_cents`,
        )
          .bind(
            product.id,
            product.kind,
            product.name,
            product.weightLabel,
            dollarsToCents(product.price),
            product.description ?? "",
            JSON.stringify(product.contents ?? []),
            JSON.stringify(product.cutMix ?? []),
            product.photo?.trim() ?? "",
            product.inventory,
            asStatus(product.status),
            product.sortOrder ?? 0,
            product.kind === "share" ? product.depositPercent : null,
            product.kind === "share" && product.depositAmount !== null
              ? dollarsToCents(product.depositAmount)
              : null,
          )
          .run();
      }
    }

    if (body.cuts) {
      for (const cut of body.cuts) {
        await env.DB.prepare(
          `INSERT INTO cuts (id, name, price_cents, status, sort_order)
           VALUES (?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             name = excluded.name,
             price_cents = excluded.price_cents,
             status = excluded.status,
             sort_order = excluded.sort_order`,
        )
          .bind(cut.id, cut.name, dollarsToCents(cut.pricePerLb), asStatus(cut.status), cut.sortOrder ?? 0)
          .run();
      }
    }

    if (body.freezers) {
      for (const freezer of body.freezers) {
        await env.DB.prepare(
          `INSERT INTO freezers (id, share_id, name, size_cu_ft, price_cents, status)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET
             share_id = excluded.share_id,
             name = excluded.name,
             size_cu_ft = excluded.size_cu_ft,
             price_cents = excluded.price_cents,
             status = excluded.status`,
        )
          .bind(
            freezer.id,
            freezer.shareId,
            freezer.name,
            freezer.sizeCuFt,
            freezer.price === null ? null : dollarsToCents(freezer.price),
            asStatus(freezer.status),
          )
          .run();
      }
    }

    return json(await loadCatalog(env.DB));
  }

  if (path === "waitlist" && request.method === "GET") {
    if (!env.DB) return json({ entries: [] });
    const result = await env.DB.prepare(
      "SELECT * FROM subscription_waitlist ORDER BY created_at DESC",
    ).all();
    return json({ entries: result.results });
  }

  if (path === "orders" && request.method === "GET") {
    if (!env.DB) return json({ orders: [] });
    const status = url.searchParams.get("status");
    const payment = url.searchParams.get("payment");
    const freezer = url.searchParams.get("freezer");
    let sql = "SELECT * FROM orders WHERE 1=1";
    const binds: string[] = [];
    if (status) {
      sql += " AND status = ?";
      binds.push(status);
    }
    if (payment) {
      sql += " AND payment_status = ?";
      binds.push(payment);
    }
    if (freezer === "quote") sql += " AND freezer_quote = 1";
    if (freezer === "addon") sql += " AND freezer_requested = 1";
    sql += " ORDER BY created_at DESC";
    const result = await env.DB.prepare(sql).bind(...binds).all();
    return json({ orders: result.results });
  }

  if (path === "orders" && request.method === "PATCH") {
    if (!env.DB) return json({ error: "Database is not bound." }, 503);
    const body = (await request.json()) as {
      id?: string;
      status?: string;
      markBalancePaid?: boolean;
      method?: string;
    };
    if (!body.id) return json({ error: "Order id is required." }, 400);
    if (body.status) {
      await env.DB.prepare("UPDATE orders SET status = ? WHERE id = ?").bind(body.status, body.id).run();
    }
    if (body.markBalancePaid) {
      const method = body.method === "check" || body.method === "card" ? body.method : "cash";
      await env.DB.prepare(
        `UPDATE orders
         SET payment_status = 'balance_paid',
             balance_due_cents = 0,
             amount_paid_cents = estimated_cents,
             balance_paid_method = ?
         WHERE id = ?`,
      )
        .bind(method, body.id)
        .run();
    }
    const order = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(body.id).first();
    return json({ order });
  }

  return json({ error: "Not found" }, 404);
};
