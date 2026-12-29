import { loadCatalog } from "../_lib/catalog";
import { json } from "../_lib/http";

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const catalog = await loadCatalog(env.DB);
  return json({
    ...catalog,
    paymentsEnabled: Boolean(env.DB && env.STRIPE_SECRET_KEY),
  });
};
