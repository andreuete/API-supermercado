import { ArrowLeft, ArrowRight } from 'lucide-react'

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  return <nav className="store-pagination" aria-label="Paginación de productos">
    <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)}><ArrowLeft size={16} /> Anterior</button>
    <span>Página <strong>{page}</strong> de <strong>{totalPages}</strong></span>
    <button type="button" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Siguiente <ArrowRight size={16} /></button>
  </nav>
}
