import { useState } from 'react'
import aiAssistantService, { getAiAssistantErrorMessage } from '../services/aiAssistantService'

const MAX_HISTORY = 8

export function useProductAssistant(product) {
  const [messages, setMessages] = useState([])
  const [question, setQuestion] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function submitQuestion(event) {
    event.preventDefault()
    const text = question.trim()
    if (!text || sending) return

    const history = messages.slice(-MAX_HISTORY)
    setMessages((current) => [...current, { role: 'user', content: text }])
    setQuestion('')
    setError('')
    setSending(true)

    try {
      const answer = await aiAssistantService.askAboutProduct(product, text, history)
      setMessages((current) => [...current, { role: 'assistant', content: answer }])
    } catch (requestError) {
      setMessages((current) => current.slice(0, -1))
      setQuestion(text)
      setError(getAiAssistantErrorMessage(requestError))
    } finally {
      setSending(false)
    }
  }

  function handleQuestionKeyDown(event) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  return {
    messages,
    question,
    setQuestion,
    error,
    sending,
    submitQuestion,
    handleQuestionKeyDown,
  }
}
