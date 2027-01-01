import { useEffect, useState } from "react";
import { DEFAULT_CATALOG, type CatalogCut } from "../../shared/catalog";
import { formatCutoffDate, formatLb, nextCutoffDate } from "../../shared/subscription";
import { fetchCatalog } from "../catalogClient";
import { formatMoney } from "../money";
import {
  SAMPLE_SUBSCRIBERS,
  cutRollup,
  dollars,
  planLabel,
  sampleBoxLb,
  subscriberDiscountTakenCents,
  subscriberMonthlyCents,
} from "../subscribe/sampleSubscribers";

export function SubscribersPreview({ cuts }: { cuts?: CatalogCut[] }) {
  const [liveCuts, setLiveCuts] = useState<CatalogCut[]>(cuts ?? DEFAULT_CATALOG.cuts);

  useEffect(() => {
    if (cuts?.length) {
      setLiveCuts(cuts);
      return;
    }
    void fetchCatalog().then((catalog) => setLiveCuts(catalog.cuts));
  }, [cuts]);

  const cutoff = formatCutoffDate(nextCutoffDate());
  const rollup = cutRollup(SAMPLE_SUBSCRIBERS);

  return (
    <section className="admin-panel subscribers-preview">
      <div className="preview-banner compact">
        Preview only. Sample subscriber rows, not live customers. No billing and no production writes.
      </div>
      <h2>Subscribers (preview)</h2>
      <p>
        Sample data for the monthly box preview. Next cutoff for the roll-up: <strong>{cutoff}</strong>.
        Paused and skipped sample boxes are left out of the next-cutoff totals.
      </p>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Family name</th>
              <th>Plan</th>
              <th>Box lb</th>
              <th>Monthly price</th>
              <th>Months completed</th>
              <th>Skips used</th>
              <th>Discount taken so far</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {SAMPLE_SUBSCRIBERS.map((row) => (
              <tr key={row.familyName}>
                <td>{row.familyName}</td>
                <td>{planLabel(row.plan)}</td>
                <td>{formatLb(sampleBoxLb(row))}</td>
                <td>{formatMoney(dollars(subscriberMonthlyCents(liveCuts, row)))}</td>
                <td>{row.monthsCompleted}</td>
                <td>{row.skipsUsed}</td>
                <td>{formatMoney(dollars(subscriberDiscountTakenCents(liveCuts, row)))}</td>
                <td>{row.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>Monthly cut totals for next cutoff</h3>
      <p className="fine">Sample roll-up of active boxes only. Prices stay in sync with the current cut list.</p>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Cut</th>
              <th>Total lb</th>
            </tr>
          </thead>
          <tbody>
            {rollup.map((item) => {
              const cut = liveCuts.find((entry) => entry.id === item.cutId);
              return (
                <tr key={item.cutId}>
                  <td>{cut?.name ?? item.cutId}</td>
                  <td>{formatLb(item.lb)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function SubscribersPreviewPage() {
  return (
    <main className="admin-shell">
      <header className="admin-top">
        <h1>Holt Farms admin</h1>
        <a className="btn outline" href="/admin">
          Admin sign-in
        </a>
      </header>
      <SubscribersPreview />
    </main>
  );
}
