export default function QtyControl({ qty, onDecrease, onIncrease }) {
  return (
    <div className="qty-control">
      <button type="button" className="qty-control__btn" onClick={onDecrease} aria-label="Уменьшить">
        −
      </button>
      <span className="qty-control__value">{qty}</span>
      <button type="button" className="qty-control__btn" onClick={onIncrease} aria-label="Увеличить">
        +
      </button>
    </div>
  );
}
