import { SlidersHorizontal } from 'lucide-react'

export default function Filters({ categories, brands, values, onChange, onReset, hasFilters }) {
  return <aside className="store-filters" aria-label="Filtros de productos">
    <div className="store-filter-title"><SlidersHorizontal size={17} /><h2>Filtrar productos</h2></div>
    <label className="store-filter-field">
      <span>Categoría</span>
      <select value={values.category} onChange={(event) => onChange('category', event.target.value)}>
        <option value="">Todas las categorías</option>
        {categories.map((category) => <option key={category.id ?? category._id} value={category.id ?? category._id}>{category.name}</option>)}
      </select>
    </label>
    <label className="store-filter-field">
      <span>Marca</span>
      <select value={values.brand} onChange={(event) => onChange('brand', event.target.value)}>
        <option value="">Todas las marcas</option>
        {brands.map((brand) => <option key={brand.id ?? brand._id} value={brand.id ?? brand._id}>{brand.name}</option>)}
      </select>
    </label>
    <div className="store-filter-field">
      <span>Precio (€)</span>
      <div className="store-price-fields">
        <label><span className="sr-only">Precio mínimo</span><input type="number" min="0" step="0.01" value={values.minPrice} onChange={(event) => onChange('minPrice', event.target.value)} placeholder="Desde" /></label>
        <label><span className="sr-only">Precio máximo</span><input type="number" min="0" step="0.01" value={values.maxPrice} onChange={(event) => onChange('maxPrice', event.target.value)} placeholder="Hasta" /></label>
      </div>
    </div>
    {hasFilters && <button type="button" className="store-reset" onClick={onReset}>Limpiar filtros</button>}
  </aside>
}
