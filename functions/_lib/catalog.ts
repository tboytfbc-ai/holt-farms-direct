import { DEFAULT_CATALOG, normalizePhoto, type Catalog, type CatalogCut, type CatalogFreezer, type CatalogProduct, type ItemStatus } from "../../shared/catalog";

type ProductRow = {
  id: string;
  kind: "box" | "share";
  name: string;
  weight_label: string;
  price_cents: number;
  description: string;
  contents_json: string;
  cut_mix_json: string;
  photo: string;
  inventory: number | null;
  status: ItemStatus;
  sort_order: number;
  deposit_percent: number | null;
  deposit_cents: number | null;
};

type CutRow = {
  id: string;
  name: string;
  price_cents: number;
  status: ItemStatus;
  sort_order: number;
};

type FreezerRow = {
  id: string;
  share_id: string;
  name: string;
  size_cu_ft: number;
  price_cents: number | null;
  status: ItemStatus;
};

function parseJson<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export async function loadCatalog(db: D1Database | undefined): Promise<Catalog> {
  if (!db) return { ...DEFAULT_CATALOG, source: "fallback" };
  try {
    const [products, cuts, freezers] = await Promise.all([
      db.prepare("SELECT * FROM products ORDER BY sort_order, name").all<ProductRow>(),
      db.prepare("SELECT * FROM cuts ORDER BY sort_order, name").all<CutRow>(),
      db.prepare("SELECT * FROM freezers ORDER BY size_cu_ft, name").all<FreezerRow>(),
    ]);
    if (!products.results.length) return { ...DEFAULT_CATALOG, source: "fallback" };
    return {
      deliveryFee: DEFAULT_CATALOG.deliveryFee,
      source: "database",
      products: products.results.map(
        (row): CatalogProduct => ({
          id: row.id,
          kind: row.kind,
          name: row.name,
          weightLabel: row.weight_label,
          price: row.price_cents / 100,
          description: row.description ?? "",
          contents: parseJson(row.contents_json, []),
          cutMix: parseJson(row.cut_mix_json, []),
          photo: normalizePhoto(row.photo),
          inventory: row.inventory,
          status: row.status,
          sortOrder: row.sort_order,
          depositPercent: row.deposit_percent,
          depositAmount: row.deposit_cents === null ? null : row.deposit_cents / 100,
        }),
      ),
      cuts: cuts.results.map(
        (row): CatalogCut => ({
          id: row.id,
          name: row.name,
          pricePerLb: row.price_cents / 100,
          status: row.status,
          sortOrder: row.sort_order,
        }),
      ),
      freezers: freezers.results.map(
        (row): CatalogFreezer => ({
          id: row.id,
          shareId: row.share_id,
          name: row.name,
          sizeCuFt: row.size_cu_ft,
          price: row.price_cents === null ? null : row.price_cents / 100,
          status: row.status,
        }),
      ),
    };
  } catch {
    return { ...DEFAULT_CATALOG, source: "fallback" };
  }
}

export function dollarsToCents(value: number): number {
  return Math.round(value * 100);
}
