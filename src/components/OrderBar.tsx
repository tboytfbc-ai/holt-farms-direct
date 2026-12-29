import { formatMoney } from "../money";

type OrderBarProps = {
  itemCount: number;
  estimatedTotal: number;
  onReview: () => void;
};

export function OrderBar({ itemCount, estimatedTotal, onReview }: OrderBarProps) {
  if (itemCount < 1) return null;
  const itemLabel = itemCount === 1 ? "1 item" : `${itemCount} items`;
  return (
    <div className="order-bar" role="status">
      <div>
        <strong>{itemLabel}</strong>
        <span>{formatMoney(estimatedTotal)} estimated</span>
      </div>
      <button type="button" className="btn light" onClick={onReview}>
        Review order
      </button>
    </div>
  );
}
