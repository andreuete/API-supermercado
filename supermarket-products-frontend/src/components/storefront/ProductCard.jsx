import { useState } from 'react'
import { ArrowUpRight, Package } from 'lucide-react'
import { Link } from 'react-router-dom'

const money = (value) => Number(value).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })
const productId = (product) => product?.id ?? product?._id
const productPath = (product) => `/shop/${encodeURIComponent(product.slug || productId(product))}`

export default function ProductCard({ product, compact = false, detailQuery = '' }) {
  const [imageFailed, setImageFailed] = useState(false)
  const prices = (product.variants || []).map((variant) => Number(variant.price)).filter(Number.isFinite)
  const price = prices.length ? Math.min(...prices) : null
  const image = product.images?.[0]
  const detailPath = `${productPath(product)}${detailQuery}`

  return <article className={`store-product-card${compact ? ' store-product-card-compact' : ''}`}>
    <Link to={detailPath} className="store-product-visual" aria-label={`Ver ${product.name}`}>
      {image?.url && !imageFailed
        ? <img src={image.url} alt={image.alt_text || product.name} loading="lazy" onError={() => setImageFailed(true)} />
        : <div className="store-product-placeholder" aria-hidden="true"><Package size={36} strokeWidth={1.3} /><span>{product.category?.name || 'Selección fresca'}</span></div>}
      <span className="store-product-category">{product.category?.name || 'Producto'}</span>
    </Link>
    <div className="store-product-copy">
      <p className="store-product-brand">{product.brand?.name || 'Mercado'}</p>
      <Link to={detailPath} className="store-product-name">{product.name}</Link>
      <div className="store-product-bottom">
        <strong>{price === null ? 'Consultar precio' : money(price)}</strong>
        <Link to={detailPath} aria-label={`Ver detalles de ${product.name}`}><ArrowUpRight size={18} /></Link>
      </div>
    </div>
  </article>
}

export { productId, productPath }
