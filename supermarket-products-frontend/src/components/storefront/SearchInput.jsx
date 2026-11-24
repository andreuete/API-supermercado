import { Search, X } from 'lucide-react'

export default function SearchInput({ value, onChange, onClear }) {
  return <label className="store-search">
    <Search size={18} aria-hidden="true" />
    <span className="sr-only">Buscar productos</span>
    <input
      type="search"
      value={value}
      maxLength={100}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Busca un producto"
      autoComplete="off"
    />
    {value && <button type="button" onClick={onClear} aria-label="Limpiar búsqueda"><X size={16} /></button>}
  </label>
}
