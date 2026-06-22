export default function CategoryFilter({ categories, active, onChange }) {
  return (
    <div className="categories" role="tablist" aria-label="Категории">
      {categories.map((cat) => (
        <button
          key={cat.id}
          type="button"
          role="tab"
          aria-selected={active === cat.id}
          className={`categories__item ${active === cat.id ? 'categories__item--active' : ''}`}
          onClick={() => onChange(cat.id)}
        >
          <span className="categories__icon">{cat.icon}</span>
          <span>{cat.name}</span>
        </button>
      ))}
    </div>
  );
}
