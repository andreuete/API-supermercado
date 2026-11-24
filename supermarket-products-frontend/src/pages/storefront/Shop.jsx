import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, RotateCcw } from 'lucide-react'
import ErrorState from '../../components/Error'
import Filters from '../../components/storefront/Filters'
import Pagination from '../../components/storefront/Pagination'
import ProductCard from '../../components/storefront/ProductCard'
import SearchInput from '../../components/storefront/SearchInput'
import { useStoreProducts } from '../../hooks/useStoreProducts'
import storefrontService, { getStorefrontErrorMessage } from '../../services/storefrontService'

const entityId = (entity) => entity.id ?? entity._id
const filterKeys = ['category', 'brand', 'minPrice', 'maxPrice', 'q']

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchDraft, setSearchDraft] = useState(searchParams.get('q') || '')
  const [entities, setEntities] = useState({ categories: [], brands: [] })
  const [entityError, setEntityError] = useState('')
  const [entityAttempt, setEntityAttempt] = useState(0)
  const query = useMemo(() => {
    const params = Object.fromEntries(searchParams.entries())
    return { ...params, page: params.page || '1', pageSize: params.pageSize || '12' }
  }, [searchParams])
  const { items, page, total, totalPages, loading, error, retry } = useStoreProducts(query)

  useEffect(() => {
    setSearchDraft(searchParams.get('q') || '')
  }, [searchParams])

  useEffect(() => {
    const controller = new AbortController()
    setEntityError('')
    Promise.all([
      storefrontService.getCategories({ signal: controller.signal }),
      storefrontService.getBrands({ signal: controller.signal }),
    ]).then(([categories, brands]) => setEntities({ categories, brands }))
      .catch((requestError) => {
        if (requestError.name !== 'CanceledError' && requestError.name !== 'AbortError') {
          setEntityError(getStorefrontErrorMessage(requestError, 'No se pudieron cargar los filtros.'))
        }
      })
    return () => controller.abort()
  }, [entityAttempt])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const value = searchDraft.trim()
      if (value === (searchParams.get('q') || '')) return
      const current = new URLSearchParams(searchParams)
      if (value) current.set('q', value)
      else current.delete('q')
      current.delete('page')
      if (current.toString() !== searchParams.toString()) setSearchParams(current, { replace: true })
    }, 350)
    return () => window.clearTimeout(timer)
  }, [searchDraft, searchParams, setSearchParams])

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete('page')
    setSearchParams(next)
  }
  const changePage = (nextPage) => {
    const next = new URLSearchParams(searchParams)
    if (nextPage <= 1) next.delete('page')
    else next.set('page', String(nextPage))
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const resetFilters = () => {
    const next = new URLSearchParams()
    if (query.pageSize !== '12') next.set('pageSize', query.pageSize)
    setSearchDraft('')
    setSearchParams(next)
  }
  const hasFilters = filterKeys.some((key) => Boolean(searchParams.get(key)))
  const detailQuery = searchParams.toString() ? `?${searchParams.toString()}` : ''
  const values = {
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
  }

  return <div className="store-shop">
    <section className="store-shop-intro">
      <div><span className="store-eyebrow">Todo lo que buscas</span><h1>La tienda</h1><p>Productos de cada día, organizados para que encontrar lo tuyo sea sencillo.</p></div>
      <div className="store-breadcrumb"><Link to="/">Inicio</Link><ArrowRight size={14} /><span>Tienda</span></div>
    </section>

    <div className="store-shop-toolbar">
      <SearchInput value={searchDraft} onChange={setSearchDraft} onClear={() => setSearchDraft('')} />
      {total > 0 && <p className="store-results-count">{total} {total === 1 ? 'producto' : 'productos'}</p>}
    </div>
    {entityError && <div className="store-inline-error" role="alert"><p>{entityError}</p><button type="button" onClick={() => setEntityAttempt((value) => value + 1)}>Volver a intentar</button></div>}

    <div className="store-shop-layout">
      <Filters
        categories={entities.categories}
        brands={entities.brands}
        values={values}
        onChange={updateFilter}
        onReset={resetFilters}
        hasFilters={hasFilters}
      />
      <section className="store-results" aria-live="polite">
        {loading
          ? <div className="store-product-grid">{Array.from({ length: 8 }, (_, index) => <div className="store-product-skeleton" key={index} />)}</div>
          : error
            ? <ErrorState title="No se pudo cargar la tienda" message={error} onRetry={retry} />
            : items.length
              ? <div className="store-product-grid">{items.map((product) => <ProductCard key={entityId(product)} product={product} detailQuery={detailQuery} />)}</div>
              : <div className="store-empty-state">
                <span className="store-empty-icon"><RotateCcw size={22} /></span>
                <h2>No encontramos productos</h2>
                <p>Prueba otra búsqueda o quita alguno de los filtros.</p>
                {hasFilters && <button type="button" className="store-secondary-button" onClick={resetFilters}>Quitar filtros</button>}
              </div>}
        {!loading && !error && items.length > 0 && <Pagination page={page} totalPages={totalPages} onChange={changePage} />}
      </section>
    </div>
  </div>
}
