import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { AdminApp } from "./admin/AdminApp";
import { OrderResult } from "./components/OrderResult";
import { SubscribePage } from "./subscribe/SubscribePage";
import "./index.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element #root was not found.");
}

const path = window.location.pathname.replace(/\/$/, "") || "/";

createRoot(root).render(
  <StrictMode>
    {path === "/admin" ? (
      <AdminApp />
    ) : path === "/subscribe" ? (
      <SubscribePage />
    ) : path === "/order/success" ? (
      <OrderResult kind="success" />
    ) : path === "/order/cancel" ? (
      <OrderResult kind="cancel" />
    ) : (
      <App />
    )}
  </StrictMode>,
);
