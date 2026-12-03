# Supermarket AI Backend

Servicio Express que ofrece un asistente conversacional para responder preguntas sobre el producto que se está viendo. Usa Ollama con un modelo local y solo recibe los datos públicos del producto enviados por la tienda; no necesita conectarse a MongoDB.

## Requisitos

- Node.js 18 o posterior.
- Ollama instalado y en ejecución, con el modelo `qwen2.5-coder:7b` descargado.
- `.env` en la raíz de este proyecto con la configuración de Ollama.

Descarga el modelo si aún no está instalado:

```bash
ollama pull qwen2.5-coder:7b
```

Variables opcionales:

```env
PORT=3001
CORS_ORIGIN=http://localhost:5173
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5-coder:7b
```

`OLLAMA_BASE_URL` y `OLLAMA_MODEL` tienen esos valores por defecto. `CORS_ORIGIN` acepta varios orígenes separados por comas. El modelo se ejecuta en Ollama local y no requiere una API key remota.

## Arranque

```bash
npm install
npm run dev
```

El servidor escucha por defecto en `http://localhost:3001`. Comprueba su estado en `GET /health`.

## API

`POST /api/assistant/chat`

```json
{
  "product": {
    "name": "Leche entera",
    "description": "Leche de vaca entera UHT.",
    "brand": { "name": "Ejemplo" },
    "category": { "name": "Lácteos" },
    "variants": [
      {
        "price": 1.15,
        "stock": 24,
        "attributes": { "volumen": "1 L" },
        "is_active": true
      }
    ]
  },
  "question": "¿Qué formatos hay disponibles?",
  "history": []
}
```

`history` es opcional; contiene hasta 8 mensajes anteriores con `role` (`user` o `assistant`) y `content`. La respuesta tiene la forma:

```json
{
  "success": true,
  "data": {
    "answer": "Actualmente hay un formato de 1 L."
  }
}
```

El servicio limita cada pregunta y el historial, restringe el tamaño del cuerpo y aplica un límite de 20 consultas por minuto y dirección IP. Si un dato no está en la ficha, el agente debe indicarlo en vez de inventarlo.

## Frontend

El frontend puede llamar a este servicio directamente desde el navegador. `VITE_AI_API_URL` es opcional y por defecto apunta a `http://localhost:3001/api/assistant`.
