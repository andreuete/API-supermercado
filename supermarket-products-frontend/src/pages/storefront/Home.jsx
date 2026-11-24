import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Leaf, Package } from 'lucide-react'
import Carousel from '../../components/storefront/Carousel'
import ProductCard from '../../components/storefront/ProductCard'
import storefrontService, { getStorefrontErrorMessage } from '../../services/storefrontService'

const categoryEmojis = {
  lácteos: '🥛',
  leche: '🥛',
  yogures: '🥣',
  frutas: '🍊',
  verduras: '🥬',
  panadería: '🥖',
  pan: '🥖',
  bebidas: '🥤',
  agua: '💧',
  refrescos: '🥤',
  despensa: '🫒',
  'pasta y arroz': '🍝',
  aceites: '🫒',
}
const entityId = (entity) => entity.id ?? entity._id

export default function Home() {
  const [catalog, setCatalog] = useState({ categories: [], brands: [], products: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    Promise.all([
      storefrontService.getCategories({ signal: controller.signal }),
      storefrontService.getBrands({ signal: controller.signal }),
      storefrontService.getProducts({ page: 1, pageSize: 4 }, { signal: controller.signal }),
    ]).then(([categories, brands, products]) => {
      setCatalog({ categories, brands, products: products.items })
    }).catch((requestError) => {
      if (requestError.name !== 'CanceledError' && requestError.name !== 'AbortError') {
        setError(getStorefrontErrorMessage(requestError, 'No se pudo cargar el catálogo.'))
      }
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })
    return () => controller.abort()
  }, [attempt])

  return <div className="store-home">
    <section className="store-hero">
      <div className="store-hero-copy">
        <span className="store-eyebrow"><Leaf size={14} /> Tu mercado de cada día</span>
        <h1>Lo bueno de<br />cada día<span>.</span></h1>
        <p>Encuentra tus productos favoritos, descubre marcas de confianza y llena tu cesta a tu manera.</p>
        <Link to="/shop" className="store-primary-button">Explorar productos <ArrowRight size={17} /></Link>
        <div className="store-hero-note"><span className="store-live-dot" /> Un catálogo que crece contigo</div>
      </div>
      <div className="store-hero-art" aria-label="Selección de productos frescos">
        <div className="store-art-orbit store-art-orbit-one" />
        <div className="store-art-orbit store-art-orbit-two" />
        <span className="store-art-label">Fresco, fácil, cerca</span>
        <span className="store-art-fruit store-art-fruit-one">🍊</span>
        <span className="store-art-fruit store-art-fruit-two">🥬</span>
        <span className="store-art-fruit store-art-fruit-three">🥖</span>
        <span className="store-art-fruit store-art-fruit-four">🥛</span>
        <span className="store-art-asterisk">✳</span>
      </div>
    </section>

    {error && <div className="store-inline-error" role="alert">
      <p>{error}</p><button type="button" onClick={() => setAttempt((value) => value + 1)}>Volver a intentar</button>
    </div>}

    <Carousel title="Compra por categoría" description="Encuentra rápidamente lo que necesitas.">
      {loading
        ? Array.from({ length: 6 }, (_, index) => <div key={index} className="store-category-skeleton" aria-hidden="true" />)
        : catalog.categories.map((category) => <Link
          key={entityId(category)}
          to={`/shop?category=${encodeURIComponent(entityId(category))}`}
          className="store-category-tile"
        >
          <span className="store-category-emoji" aria-hidden="true">{categoryEmojis[category.name.toLowerCase()] || '🧺'}</span>
          <span className="store-category-name">{category.name}</span>
          <ArrowUpRight size={16} className="store-category-arrow" />
        </Link>)}
      {!loading && !error && catalog.categories.length === 0 && <p className="store-muted">Todavía no hay categorías disponibles.</p>}
    </Carousel>

    <Carousel title="Marcas que conoces" description="Tus imprescindibles, todos en el mismo sitio." className="store-brand-section">
      {loading
        ? Array.from({ length: 6 }, (_, index) => <div key={index} className="store-brand-skeleton" aria-hidden="true" />)
        : catalog.brands.map((brand) => <Link
          key={entityId(brand)}
          to={`/shop?brand=${encodeURIComponent(entityId(brand))}`}
          className="store-brand-tile"
        ><span>{brand.name}</span><ArrowUpRight size={15} /></Link>)}
      {!loading && !error && catalog.brands.length === 0 && <p className="store-muted">Todavía no hay marcas disponibles.</p>}
    </Carousel>

    <section className="store-section store-featured-section">
      <div className="store-section-heading">
        <div><h2>Un buen comienzo</h2><p>Una pequeña selección para empezar a explorar.</p></div>
        <Link to="/shop" className="store-text-link">Ver toda la tienda <ArrowRight size={16} /></Link>
      </div>
      {loading
        ? <div className="store-product-grid">{Array.from({ length: 4 }, (_, index) => <div className="store-product-skeleton" key={index} />)}</div>
        : catalog.products.length
          ? <div className="store-product-grid">{catalog.products.map((product) => <ProductCard key={entityId(product)} product={product} compact />)}</div>
          : !error && <div className="store-empty-inline"><Package size={22} /><span>Pronto encontrarás nuevos productos aquí.</span></div>}
    </section>
  </div>
}
