import axios from 'axios'

const baseURL = (import.meta.env.VITE_AI_API_URL || 'http://localhost:3001/api/assistant').replace(/\/$/, '')
const client = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  timeout: 125000,
})

export const getAiAssistantErrorMessage = (error) => {
  if (error?.response?.data?.message) return error.response.data.message
  if (error?.request) return 'No se pudo conectar con el asistente. Comprueba que el servicio está disponible.'
  return error?.message || 'No se pudo obtener una respuesta del asistente.'
}

const aiAssistantService = {
  async askAboutProduct(product, question, history) {
    const response = await client.post('/chat', { product, question, history })
    return response.data.data.answer
  },
}

export default aiAssistantService
