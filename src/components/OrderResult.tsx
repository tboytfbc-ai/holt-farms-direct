type OrderResultProps = {
  kind: "success" | "cancel";
};

export function OrderResult({ kind }: OrderResultProps) {
  const params = new URLSearchParams(window.location.search);
  const orderId = params.get("order");
  return (
    <section className="thanks-wrap">
      <div className="thanks-card">
        <p className="eyebrow">{kind === "success" ? "Checkout received" : "Checkout canceled"}</p>
        <h2>{kind === "success" ? "Thank you. We’ll be in touch." : "Your checkout was canceled."}</h2>
        <p>
          {kind === "success"
            ? "We’ll confirm availability, total, and handoff before any remaining balance is due."
            : "Your order request is saved as pending if checkout was started. You can return to the shop and try again."}
        </p>
        {orderId ? <p>Order reference: {orderId}</p> : null}
        <p>
          <a className="btn" href="/">
            Back to the shop
          </a>
        </p>
      </div>
    </section>
  );
}
