import { useEffect, useState, type FormEvent } from "react";
import type { Catalog, CatalogProduct, ItemStatus } from "../../shared/catalog";
import { formatMoney } from "../money";
import { SubscribersPreview } from "./SubscribersPreview";

type OrderRow = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string;
  zip: string;
  handoff: string;
  payment_status: string;
  amount_paid_cents: number;
  balance_due_cents: number;
  estimated_cents: number;
  freezer_requested: number;
  freezer_quote: number;
  status: string;
  items_json: string;
};

const STATUSES: ItemStatus[] = ["available", "sold_out", "preorder"];

export function AdminApp() {
  const [authenticated, setAuthenticated] = useState(false);
  const [passwordLogin, setPasswordLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [freezerFilter, setFreezerFilter] = useState("");
  const [tab, setTab] = useState<"packages" | "cuts" | "freezers" | "orders" | "subscribers">("packages");

  async function refreshSession() {
    const response = await fetch("/api/admin/session");
    const data = (await response.json()) as { authenticated?: boolean; passwordLogin?: boolean };
    setAuthenticated(Boolean(data.authenticated));
    setPasswordLogin(Boolean(data.passwordLogin));
    return Boolean(data.authenticated);
  }

  async function loadAdmin() {
    const [catalogResponse, ordersResponse] = await Promise.all([
      fetch("/api/admin/catalog"),
      fetch(`/api/admin/orders?status=${statusFilter}&payment=${paymentFilter}&freezer=${freezerFilter}`),
    ]);
    if (catalogResponse.status === 401 || ordersResponse.status === 401) {
      setAuthenticated(false);
      return;
    }
    setCatalog((await catalogResponse.json()) as Catalog);
    const orderData = (await ordersResponse.json()) as { orders: OrderRow[] };
    setOrders(orderData.orders ?? []);
  }

  useEffect(() => {
    void refreshSession().then((ok) => {
      if (ok) void loadAdmin();
    });
  }, []);

  useEffect(() => {
    if (authenticated) void loadAdmin();
  }, [authenticated, statusFilter, paymentFilter, freezerFilter]);

  async function requestLink(event: FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    const response = await fetch("/api/admin/login-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = (await response.json()) as { message?: string };
    setNotice(data.message || "If that email is allowed, a link was sent");
    if (!response.ok && response.status !== 200) {
      setNotice("If that email is allowed, a link was sent");
    }
  }

  async function login(event: FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error || "Login failed.");
      return;
    }
    setAuthenticated(true);
  }

  async function saveCatalog(next: Catalog) {
    const response = await fetch("/api/admin/catalog", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    if (!response.ok) {
      setError("Could not save catalog changes.");
      return;
    }
    setCatalog((await response.json()) as Catalog);
  }

  if (!authenticated) {
    const invalidLink = new URLSearchParams(window.location.search).get("signin") === "invalid";
    return (
      <main className="admin-shell">
        <form className="admin-login" onSubmit={requestLink}>
          <h1>Holt Farms admin</h1>
          <p>Enter an allowed email and we will send a single-use sign-in link.</p>
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          {invalidLink ? <p className="form-error">That sign-in link is invalid or expired.</p> : null}
          {notice ? <p>{notice}</p> : null}
          {error ? <p className="form-error">{error}</p> : null}
          <button className="btn" type="submit">
            Email me a sign-in link
          </button>
        </form>
        {passwordLogin ? (
          <form className="admin-login" onSubmit={login}>
            <label>
              Password fallback
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            <button className="btn" type="submit">
              Sign in with password
            </button>
          </form>
        ) : null}
      </main>
    );
  }

  if (!catalog) return <main className="admin-shell">Loading…</main>;

  return (
    <main className="admin-shell">
      <header className="admin-top">
        <h1>Holt Farms admin</h1>
        <button
          className="btn"
          type="button"
          onClick={() => {
            void fetch("/api/admin/logout", { method: "POST" }).then(() => setAuthenticated(false));
          }}
        >
          Sign out
        </button>
      </header>
      <nav className="admin-tabs">
        {(
          [
            ["packages", "packages"],
            ["cuts", "cuts"],
            ["freezers", "freezers"],
            ["orders", "orders"],
            ["subscribers", "Subscribers (preview)"],
          ] as const
        ).map(([item, label]) => (
          <button key={item} type="button" className={tab === item ? "active" : ""} onClick={() => setTab(item)}>
            {label}
          </button>
        ))}
      </nav>
      {error ? <p className="form-error">{error}</p> : null}

      {tab === "packages" ? (
        <section className="admin-panel">
          {catalog.products.map((product, index) => (
            <article key={product.id} className="admin-card">
              <label>
                Name
                <input
                  value={product.name}
                  onChange={(event) => {
                    const products = catalog.products.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, name: event.target.value } : item,
                    );
                    setCatalog({ ...catalog, products });
                  }}
                />
              </label>
              <label>
                Weight
                <input
                  value={product.weightLabel}
                  onChange={(event) => {
                    const products = catalog.products.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, weightLabel: event.target.value } : item,
                    );
                    setCatalog({ ...catalog, products });
                  }}
                />
              </label>
              <label>
                Price
                <input
                  type="number"
                  value={product.price}
                  onChange={(event) => {
                    const products = catalog.products.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, price: Number(event.target.value) } : item,
                    );
                    setCatalog({ ...catalog, products });
                  }}
                />
              </label>
              <label>
                Description
                <input
                  value={product.description ?? ""}
                  onChange={(event) => {
                    const products = catalog.products.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, description: event.target.value } : item,
                    );
                    setCatalog({ ...catalog, products });
                  }}
                />
              </label>
              <label>
                Image URL (optional)
                <input
                  value={product.photo ?? ""}
                  placeholder="Leave blank to show the Holt Farms mark"
                  onChange={(event) => {
                    const value = event.target.value;
                    const products = catalog.products.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, photo: value.trim() ? value : null } : item,
                    );
                    setCatalog({ ...catalog, products });
                  }}
                />
              </label>
              <label>
                Contents
                <input
                  value={product.contents.join(", ")}
                  onChange={(event) => {
                    const products = catalog.products.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, contents: event.target.value.split(",").map((part) => part.trim()) }
                        : item,
                    );
                    setCatalog({ ...catalog, products });
                  }}
                />
              </label>
              {product.kind === "share" ? (
                <>
                  <label>
                    Deposit percent
                    <input
                      type="number"
                      value={product.depositPercent ?? 20}
                      onChange={(event) => {
                        const products = catalog.products.map((item, itemIndex) =>
                          itemIndex === index ? { ...item, depositPercent: Number(event.target.value) } : item,
                        );
                        setCatalog({ ...catalog, products });
                      }}
                    />
                  </label>
                  <label>
                    Deposit amount
                    <input
                      type="number"
                      value={product.depositAmount ?? ""}
                      onChange={(event) => {
                        const products = catalog.products.map((item, itemIndex) =>
                          itemIndex === index
                            ? { ...item, depositAmount: event.target.value === "" ? null : Number(event.target.value) }
                            : item,
                        );
                        setCatalog({ ...catalog, products });
                      }}
                    />
                  </label>
                </>
              ) : null}
              <label>
                Inventory
                <input
                  type="number"
                  value={product.inventory ?? ""}
                  onChange={(event) => {
                    const products = catalog.products.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, inventory: event.target.value === "" ? null : Number(event.target.value) }
                        : item,
                    );
                    setCatalog({ ...catalog, products });
                  }}
                />
              </label>
              <label>
                Status
                <select
                  value={product.status}
                  onChange={(event) => {
                    const products = catalog.products.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, status: event.target.value as ItemStatus } : item,
                    );
                    setCatalog({ ...catalog, products });
                  }}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="btn"
                onClick={() =>
                  setCatalog({
                    ...catalog,
                    products: catalog.products.filter((item) => item.id !== product.id),
                  })
                }
              >
                Remove
              </button>
            </article>
          ))}
          <button
            type="button"
            className="btn"
            onClick={() => {
              const next: CatalogProduct = {
                id: `box-${Date.now()}`,
                kind: "box",
                name: "New box",
                weightLabel: "10 lbs",
                price: 0,
                description: "",
                contents: ["Describe the contents"],
                cutMix: [],
                photo: null,
                inventory: null,
                status: "available",
                sortOrder: catalog.products.length * 10,
                depositPercent: null,
                depositAmount: null,
              };
              setCatalog({ ...catalog, products: [...catalog.products, next] });
            }}
          >
            Add package
          </button>
          <button type="button" className="btn" onClick={() => void saveCatalog(catalog)}>
            Save packages
          </button>
        </section>
      ) : null}

      {tab === "cuts" ? (
        <section className="admin-panel">
          {catalog.cuts.map((cut, index) => (
            <article key={cut.id} className="admin-card">
              <label>
                Cut
                <input
                  value={cut.name}
                  onChange={(event) => {
                    const cuts = catalog.cuts.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, name: event.target.value } : item,
                    );
                    setCatalog({ ...catalog, cuts });
                  }}
                />
              </label>
              <label>
                Price per lb
                <input
                  type="number"
                  step="0.01"
                  value={cut.pricePerLb}
                  onChange={(event) => {
                    const cuts = catalog.cuts.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, pricePerLb: Number(event.target.value) } : item,
                    );
                    setCatalog({ ...catalog, cuts });
                  }}
                />
              </label>
              <label>
                Status
                <select
                  value={cut.status}
                  onChange={(event) => {
                    const cuts = catalog.cuts.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, status: event.target.value as ItemStatus } : item,
                    );
                    setCatalog({ ...catalog, cuts });
                  }}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
            </article>
          ))}
          <button type="button" className="btn" onClick={() => void saveCatalog(catalog)}>
            Save cuts
          </button>
        </section>
      ) : null}

      {tab === "freezers" ? (
        <section className="admin-panel">
          {catalog.freezers.map((freezer, index) => (
            <article key={freezer.id} className="admin-card">
              <label>
                Name
                <input
                  value={freezer.name}
                  onChange={(event) => {
                    const freezers = catalog.freezers.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, name: event.target.value } : item,
                    );
                    setCatalog({ ...catalog, freezers });
                  }}
                />
              </label>
              <label>
                Size, cu ft
                <input
                  type="number"
                  value={freezer.sizeCuFt}
                  onChange={(event) => {
                    const freezers = catalog.freezers.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, sizeCuFt: Number(event.target.value) } : item,
                    );
                    setCatalog({ ...catalog, freezers });
                  }}
                />
              </label>
              <label>
                Price, blank for quote
                <input
                  type="number"
                  value={freezer.price ?? ""}
                  onChange={(event) => {
                    const freezers = catalog.freezers.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, price: event.target.value === "" ? null : Number(event.target.value) }
                        : item,
                    );
                    setCatalog({ ...catalog, freezers });
                  }}
                />
              </label>
              <label>
                Status
                <select
                  value={freezer.status}
                  onChange={(event) => {
                    const freezers = catalog.freezers.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, status: event.target.value as ItemStatus } : item,
                    );
                    setCatalog({ ...catalog, freezers });
                  }}
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
            </article>
          ))}
          <button type="button" className="btn" onClick={() => void saveCatalog(catalog)}>
            Save freezers
          </button>
        </section>
      ) : null}

      {tab === "subscribers" ? <SubscribersPreview cuts={catalog.cuts} /> : null}

      {tab === "orders" ? (
        <section className="admin-panel">
          <div className="admin-filters">
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="">All statuses</option>
              <option value="new">New</option>
              <option value="confirmed">Confirmed</option>
              <option value="fulfilled">Fulfilled</option>
              <option value="canceled">Canceled</option>
            </select>
            <select value={paymentFilter} onChange={(event) => setPaymentFilter(event.target.value)}>
              <option value="">All payments</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="processing">Processing</option>
              <option value="failed">Failed</option>
              <option value="request">Request</option>
              <option value="balance_paid">Balance paid</option>
            </select>
            <select value={freezerFilter} onChange={(event) => setFreezerFilter(event.target.value)}>
              <option value="">All freezer requests</option>
              <option value="addon">Freezer add-on</option>
              <option value="quote">Freezer quote</option>
            </select>
          </div>
          {orders.map((order) => (
            <article key={order.id} className="admin-card">
              <p>
                <strong>{order.name}</strong> · {order.email} · {order.phone} · {order.zip}
              </p>
              <p>
                {order.handoff} · {order.payment_status} · paid {formatMoney(order.amount_paid_cents / 100)} ·
                balance {formatMoney(order.balance_due_cents / 100)}
              </p>
              <p>
                {order.freezer_quote ? "Freezer quote" : order.freezer_requested ? "Freezer add-on" : "No freezer"} ·{" "}
                {order.status}
              </p>
              <label>
                Status
                <select
                  value={order.status}
                  onChange={(event) => {
                    void fetch("/api/admin/orders", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ id: order.id, status: event.target.value }),
                    }).then(() => loadAdmin());
                  }}
                >
                  <option value="new">new</option>
                  <option value="confirmed">confirmed</option>
                  <option value="fulfilled">fulfilled</option>
                  <option value="canceled">canceled</option>
                </select>
              </label>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  void fetch("/api/admin/orders", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: order.id, markBalancePaid: true, method: "cash" }),
                  }).then(() => loadAdmin());
                }}
              >
                Mark balance paid
              </button>
            </article>
          ))}
        </section>
      ) : null}
    </main>
  );
}
