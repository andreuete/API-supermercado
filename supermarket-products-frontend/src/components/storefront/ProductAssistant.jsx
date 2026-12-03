import { Bot, Send, Sparkles, UserRound } from 'lucide-react'
import { useProductAssistant } from '../../hooks/useProductAssistant'

export default function ProductAssistant({ product }) {
  const {
    messages,
    question,
    setQuestion,
    error,
    sending,
    submitQuestion,
    handleQuestionKeyDown,
  } = useProductAssistant(product)

  return (
    <section className="store-assistant" aria-labelledby="store-assistant-title">
      <div className="store-assistant-heading">
        <span className="store-assistant-icon"><Sparkles size={18} /></span>
        <div>
          <h2 id="store-assistant-title">¿Tienes dudas sobre este producto?</h2>
          <p>Pregunta al asistente y te responderá usando la información disponible.</p>
        </div>
      </div>

      <div className="store-assistant-messages" aria-live="polite" aria-relevant="additions">
        {messages.length === 0 && (
          <p className="store-assistant-empty">
            <Bot size={17} /> Pregunta por sus formatos, precio o disponibilidad.
          </p>
        )}
        {messages.map((message, index) => (
          <div className={`store-assistant-message is-${message.role}`} key={`${index}-${message.role}`}>
            <span className="store-assistant-message-icon" aria-hidden="true">
              {message.role === 'assistant' ? <Bot size={16} /> : <UserRound size={16} />}
            </span>
            <p>{message.content}</p>
          </div>
        ))}
        {sending && <p className="store-assistant-thinking" role="status">El asistente está pensando…</p>}
      </div>

      {error && <p className="store-assistant-error" role="alert">{error}</p>}

      <form className="store-assistant-form" onSubmit={submitQuestion}>
        <label className="sr-only" htmlFor="store-assistant-question">Tu pregunta sobre el producto</label>
        <textarea
          id="store-assistant-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={handleQuestionKeyDown}
          placeholder="Escribe tu pregunta…"
          maxLength={1000}
          rows={2}
          disabled={sending}
          required
        />
        <button type="submit" disabled={sending || !question.trim()} aria-label="Enviar pregunta">
          <Send size={17} />
          <span>Enviar</span>
        </button>
      </form>
      <p className="store-assistant-disclaimer">La respuesta se basa en los datos de la ficha y puede no incluir toda la información del envase.</p>
    </section>
  )
}
