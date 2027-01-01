import { useEffect, useState } from "react";
import { DEFAULT_CATALOG, type CatalogCut } from "../../shared/catalog";
import { formatCutoffDate, formatLb, nextCutoffDate } from "../../shared/subscription";
import { formatMoney } from "../money";

type WaitlistCut = { id: string; name: string; lb: number };

type WaitlistEntry = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string;
  plan: "monthly" | "commitment";
  cuts_json: string;
  weight_lb: number;
  monthly_cents: number;
  notes: string;
};

function parseCuts(value: string): WaitlistCut[] {
  try {
    const parsed = JSON.parse(value) as WaitlistCut[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function WaitlistPanel({ cuts }: { cuts?: CatalogCut[] }) {
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const [error, setError] = useState("");
  const liveCuts = cuts?.length ? cuts : DEFAULT_CATALOG.cuts;
  const cutoff = formatCutoffDate(nextCutoffDate());

  useEffect(() => {
    void fetch("/api/admin/waitlist")
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load the waitlist.");
        const data = (await response.json()) as { entries?: WaitlistEntry[] };
        setEntries(data.entries ?? []);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load the waitlist."));
  }, []);

  const rollup = new Map<string, number>();
  for (const entry of entries) {
    for (const cut of parseCuts(entry.cuts_json)) {
      rollup.set(cut.id, (rollup.get(cut.id) ?? 0) + cut.lb);
    }
  }

  return (
    <section className="admin-panel">
      <h2>Waitlist (billing not live yet)</h2>
      <p>
        Real Monthly Box waitlist requests. Billing is not connected, so these are not charged subscriptions.
        Next cutoff for the roll-up: <strong>{cutoff}</strong>.
      </p>
      {error ? <p className="form-error">{error}</p> : null}
      {entries.length === 0 && !error ? <p>No waitlist requests yet.</p> : null}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Plan</th>
              <th>Box</th>
              <th>Box lb</th>
              <th>Monthly price</th>
              <th>Note</th>
              <th>Submitted</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <tr key={entry.id}>
                <td>{entry.name}</td>
                <td>{entry.email}</td>
                <td>{entry.phone || "—"}</td>
                <td>{entry.plan === "commitment" ? "12-month" : "Month-to-month"}</td>
                <td>
                  {parseCuts(entry.cuts_json)
                    .map((cut) => `${formatLb(cut.lb)} ${cut.name}`)
                    .join(", ")}
                </td>
                <td>{formatLb(entry.weight_lb)}</td>
                <td>{formatMoney(entry.monthly_cents / 100)}</td>
                <td>{entry.notes || "—"}</td>
                <td>{entry.created_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>Monthly cut totals from waitlist boxes</h3>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Cut</th>
              <th>Total lb</th>
            </tr>
          </thead>
          <tbody>
            {[...rollup.entries()].map(([cutId, lb]) => {
              const cut = liveCuts.find((item) => item.id === cutId);
              return (
                <tr key={cutId}>
                  <td>{cut?.name ?? cutId}</td>
                  <td>{formatLb(lb)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
