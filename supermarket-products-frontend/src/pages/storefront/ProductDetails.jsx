import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Package, ShoppingBasket } from 'lucide-react'
import storefrontService, { getStorefrontErrorMessage } from '../../services/storefrontService'
import ProductAssistant from '../../components/storefront/ProductAssistant'

const money = (value) => Number(value).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })
const activeProduct = (product) => product?.is_active !== false && !product?.deleted_at

function ProductGallery({ images, name }) {
  const [current, setCurrent] = useState(0)
  const [brokenImages, setBrokenImages] = useState({})
  const selected = images[current]

  return <section className="store-gallery" aria-label="Imágenes del producto">
    <div className="store-gallery-main">
      {selected?.url && !brokenImages[current]
        ? <img src={selected.url} alt={selected.alt_text || name} onError={() => setBrokenImages((value) => ({ ...value, [current]: true }))} />
        : <div className="store-gallery-placeholder"><Package size={58} strokeWidth={1.2} /><span>{name}</span></div>}
      {images.length > 1 && <>
        <button type="button" className="store-gallery-arrow store-gallery-prev" onClick={() => setCurrent((current - 1 + images.length) % images.length)} aria-label="Imagen anterior"><ArrowLeft size={18} /></button>
        <button type="button" className="store-gallery-arrow store-gallery-next" onClick={() => setCurrent((current + 1) % images.length)} aria-label="Imagen siguiente"><ArrowRight size={18} /></button>
      </>}
    </div>
    {images.length > 1 && <div className="store-gallery-thumbnails">
      {images.map((image, index) => <button key={`${image.url}-${index}`} type="button" className={index === current ? 'is-selected' : ''} onClick={() => setCurrent(index)} aria-label={`Ver imagen ${index + 1} de ${images.length}`}>
        {image.url && !brokenImages[index] ? <img src={image.url} alt="" onError={() => setBrokenImages((value) => ({ ...value, [index]: true }))} /> : <Package size={18} />}
      </button>)}
    </div>}
  </section>
}

export default function ProductDetails() {
  const { slug } = useParams()
  const location = useLocation()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedSku, setSelectedSku] = useState('')
  const [message, setMessage] = useState('')
  const variants = useMemo(
    () => (product?.variants || []).filter((variant) => variant.is_active !== false && !variant.deleted_at),
    [product],
  )
  const selectedVariant = variants.find((variant) => variant.sku === selectedSku) || variants[0]
  const backToShop = `/shop${location.search || ''}`

  useEffect(() => {
    if (!message) return undefined
    const timer = window.setTimeout(() => setMessage(''), 5000)
    return () => window.clearTimeout(timer)
  }, [message])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    setProduct(null)
    storefrontService.getProductBySlug(slug, { signal: controller.signal })
      .then((result) => {
        if (!activeProduct(result)) throw new Error('Este producto ya no está disponible.')
        setProduct(result)
        setSelectedSku(result.variants?.find((variant) => variant.is_active !== false && !variant.deleted_at)?.sku || '')
      })
      .catch((requestError) => {
        if (requestError.name !== 'CanceledError' && requestError.name !== 'AbortError') {
          setError(getStorefrontErrorMessage(requestError, 'No se pudo cargar el producto.'))
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [slug])

  if (loading) return <div className="store-detail-loading" aria-label="Cargando producto"><div /><div /></div>
  if (error || !product) return <section className="store-empty-state store-detail-error" role="alert">
    <span className="store-empty-icon"><Package size={22} /></span><h1>Producto no disponible</h1><p>{error || 'No se encontró el producto.'}</p><Link className="store-secondary-button" to={backToShop}><ArrowLeft size={16} /> Volver a la tienda</Link>
  </section>

  const imageList = product.images?.length ? product.images : []
  const stock = Number(selectedVariant?.stock || 0)
  const attributes = selectedVariant?.attributes && typeof selectedVariant.attributes === 'object'
    ? Object.entries(selectedVariant.attributes).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    : []
  const addSelection = () => {
    setMessage(`Variante ${selectedVariant.sku} seleccionada. El carrito estará disponible en una próxima fase.`)
  }

  return <div className="store-detail">
    <Link to={backToShop} className="store-back-link"><ArrowLeft size={16} /> Volver a la tienda</Link>
    <div className="store-detail-layout">
      <ProductGallery key={product.slug || product._id} images={imageList} name={product.name} />
      <section className="store-detail-copy">
        <div className="store-detail-tags"><span>{product.category?.name || 'Producto'}</span><span>{product.brand?.name || 'Mercado'}</span></div>
        <h1>{product.name}</h1>
        <p className="store-detail-description">{product.description || 'Consulta las características y formatos disponibles.'}</p>
        {selectedVariant && <p className="store-detail-price">{money(selectedVariant.price)} <span>IVA incluido</span></p>}

        {variants.length > 0
          ? <label className="store-variant-select">
            <span>Elige formato</span>
            <span className="store-select-wrap">
              <select value={selectedVariant?.sku || ''} onChange={(event) => { setSelectedSku(event.target.value); setMessage('') }}>
                {variants.map((variant) => {
                  const detail = Object.values(variant.attributes || {}).filter(Boolean).join(' · ')
                  return <option key={variant.sku} value={variant.sku}>{detail ? `${detail} · ` : ''}{money(variant.price)}</option>
                })}
              </select>
              <ChevronDown size={17} aria-hidden="true" />
            </span>
          </label>
          : <p className="store-no-variants">Este producto no tiene formatos disponibles en este momento.</p>}

        {selectedVariant && <div className="store-variant-stock">
          <span className={stock > 0 ? 'store-stock-dot' : 'store-stock-dot is-out'} />
          {stock > 0 ? `Disponible · ${stock} unidades` : 'Sin existencias'}
        </div>}

        <button type="button" className="store-primary-button store-add-button" disabled={!selectedVariant || stock <= 0} onClick={addSelection}>
          <ShoppingBasket size={17} /> Añadir al carrito
        </button>
        {message && <p className="store-cart-notice" role="status"><Check size={16} />{message}</p>}

        <div className="store-product-information">
          <h2>Información del producto</h2>
          <dl>
            <div><dt>Categoría</dt><dd>{product.category?.name || '—'}</dd></div>
            <div><dt>Marca</dt><dd>{product.brand?.name || '—'}</dd></div>
            {selectedVariant?.sku && <div><dt>Referencia</dt><dd>{selectedVariant.sku}</dd></div>}
            {attributes.map(([name, value]) => <div key={name}><dt>{name.replaceAll('_', ' ')}</dt><dd>{String(value)}</dd></div>)}
          </dl>
        </div>
      </section>
    </div>
    <ProductAssistant key={product._id || product.slug} product={product} />
  </div>
}
