import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { AdminApp } from "./admin/AdminApp";
import { OrderResult } from "./components/OrderResult";
import { SubscribePage } from "./subscribe/SubscribePage";
import { legacyHashRedirect, pageFromPath } from "./routes";
import "./index.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element #root was not found.");
}

const redirect = legacyHashRedirect(window.location.pathname, window.location.hash);
if (redirect) {
  window.location.replace(redirect);
} else {
  const page = pageFromPath(window.location.pathname);
  createRoot(root).render(
    <StrictMode>
      {page === "admin" ? (
        <AdminApp />
      ) : page === "subscribe" ? (
        <SubscribePage />
      ) : page === "order-success" ? (
        <OrderResult kind="success" />
      ) : page === "order-cancel" ? (
        <OrderResult kind="cancel" />
      ) : (
        <App page={page === "unknown" ? "home" : page} />
      )}
    </StrictMode>,
  );
}
