export default function PromoCodeField({
  promo,
  promoInput,
  promoError,
  onInputChange,
  onApply,
  onRemove,
}) {
  return (
    <div className="promo-code">
      <span className="promo-code__label">Промокод</span>
      {promo ? (
        <div className="promo-code__applied">
          <div className="promo-code__applied-info">
            <strong>{promo.code}</strong>
            <span>{promo.title}</span>
          </div>
          <button type="button" className="link-btn" onClick={onRemove}>
            Убрать
          </button>
        </div>
      ) : (
        <div className="promo-code__row">
          <input
            type="text"
            className="promo-code__input"
            placeholder="Например, MARKET10"
            value={promoInput}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onApply();
              }
            }}
          />
          <button type="button" className="btn btn--secondary promo-code__btn" onClick={onApply}>
            Применить
          </button>
        </div>
      )}
      {promoError && <p className="field__error promo-code__error">{promoError}</p>}
    </div>
  );
}
