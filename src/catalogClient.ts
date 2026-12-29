import { DEFAULT_CATALOG, type Catalog } from "../shared/catalog";

export type PublicCatalog = Catalog & { paymentsEnabled: boolean };

export async function fetchCatalog(): Promise<PublicCatalog> {
  try {
    const response = await fetch("/api/catalog");
    if (!response.ok) throw new Error("catalog unavailable");
    const data = (await response.json()) as PublicCatalog;
    if (!data.products?.length) throw new Error("empty catalog");
    return { ...data, paymentsEnabled: Boolean(data.paymentsEnabled) };
  } catch {
    return { ...DEFAULT_CATALOG, paymentsEnabled: false };
  }
}
