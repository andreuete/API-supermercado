import { apiRootClient } from './apiClient'

const unwrap = (response) => response?.data?.data ?? response?.data
export const getStorefrontErrorMessage = (error, fallback) => {
  if (error?.response?.data?.message) return error.response.data.message
  if (error?.request) return 'No se pudo conectar con la tienda. Comprueba que la API está disponible.'
  return error?.message || fallback
}

function listFrom(response, label) {
  const result = unwrap(response)
  if (!Array.isArray(result)) throw new Error(`La API no devolvió una lista de ${label} válida.`)
  return result
}

export const storefrontService = {
  async getCategories(config) {
    const response = await apiRootClient.get('/categories/active', config)
    return listFrom(response, 'categorías')
  },

  async getBrands(config) {
    const response = await apiRootClient.get('/brands/active', config)
    return listFrom(response, 'marcas')
  },

  async getProducts(params = {}, config) {
    const response = await apiRootClient.get('/products/active', { ...config, params })
    const result = unwrap(response)
    if (Array.isArray(result)) {
      return { items: result, page: 1, pageSize: result.length, total: result.length, totalPages: 1 }
    }
    if (!Array.isArray(result?.items)) throw new Error('La API no devolvió una lista de productos válida.')
    return result
  },

  async getProductBySlug(slug, config) {
    const response = await apiRootClient.get(`/products/store/slug/${encodeURIComponent(slug)}`, config)
    return unwrap(response)
  },
}

export default storefrontService
