# Bingo Venezolano Web

MVP funcional de una PWA tipo bombo digital para bingo venezolano, sin login obligatorio. Incluye Bingo 90, Bingo 75, animalitos editables, Web Speech API, cartones basicos, ajustes locales, modo TV y backend preparado para OpenAI.

## Plan tecnico

- Frontend: React + TypeScript + Vite.
- Estado: hooks por partida y ajustes persistidos en IndexedDB.
- Motor: `src/core/bingoEngine.ts` mantiene extraccion sin repeticion, estados, progreso, pausa, reinicio y repeticion.
- PWA: manifest y service worker para cache basico.
- Voz MVP: Web Speech API con preferencia `es-VE`.
- IA fase 2: backend Express con `/api/ai/commentary` y `/api/tts`.

## Modelo de estados

`idle -> playing -> paused -> playing -> line_claimed -> bingo_claimed -> finished`

Tambien puede volver a `idle` con reinicio. Si se agotan las bolas, pasa a `finished`.

## Estructura

```text
src/components   UI reutilizable
src/core         motor, reglas y patrones
src/data         animalitos, voces y frases
src/hooks        juego, ajustes, voz y autodraw
src/services     almacenamiento, IA y TTS
src/pages        pantallas principales
src/tests        pruebas unitarias
backend          API OpenAI/Express
```

## Instalacion local

```bash
npm install
npm run dev
```

Backend:

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

## Pruebas

```bash
npm test
npm run build
```

## Checklist MVP

- Iniciar Bingo 90 y Bingo 75.
- Cantar bolas sin repetir.
- Pausar, reanudar, reiniciar y repetir ultima bola.
- Activar/desactivar IA y sonido.
- Guardar ajustes localmente.
- Generar cartones e imprimir.
- Usar modo TV.
- Instalar como PWA desde un navegador compatible.
- Validar que la API key solo vive en `backend/.env`.
