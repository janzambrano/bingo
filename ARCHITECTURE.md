# Bingo Venezolano AI - Arquitectura tecnica

## Objetivo

Bingo Venezolano AI es una PWA de bombo digital para Bingo 90 y Bingo 75, pensada para eventos en vivo, celulares, tablets, computadores, Smart TV, Chromecast y pantallas grandes. La primera version no requiere login.

## Reglas de costo

OpenAI nunca canta numeros, animalitos ni frases repetitivas. La voz base usa archivos MP3 locales generados una sola vez con Edge-TTS. OpenAI queda limitado a comentarios dinamicos, chistes y animacion de partida, segun la frecuencia configurada.

## Componentes

```mermaid
flowchart LR
  UI[React/Vite PWA] --> Engine[BingoEngine]
  UI --> Settings[IndexedDB settings]
  UI --> Data[public/data/animalitos.json]
  UI --> Audio[MP3 locales public/audio]
  UI --> API[Express API]
  API --> OpenAI[OpenAI comentarios]
  API --> Edge[Edge-TTS comentarios IA]
  API --> Cache[Cache memoria + MP3]
```

## Modelo de datos

- `public/data/animalitos.json`: mapa editable `numero -> etiqueta hablada`.
- `src/data/animalitos.ts`: fallback editorial y metadata de soporte/confianza.
- `bingo-ve-settings` en IndexedDB: voz, IA, offline, humor, frecuencia, velocidad, sonido y modo TV.
- `public/audio/paola/{n}.mp3` y `public/audio/sebastian/{n}.mp3`: audios base pregenerados.
- `public/audio/commentary/*.mp3`: cache de comentarios generados por Edge-TTS.

## Flujo de bola

1. El motor extrae una bola sin repeticion.
2. El frontend busca la etiqueta en `animalitos.json`.
3. Reproduce `/audio/{voz}/{numero}.mp3`.
4. Si no existe el MP3 y no esta en offline, usa Web Speech solo como fallback de desarrollo.
5. Si IA esta activa y la probabilidad aplica, pide comentario a `/api/ai/commentary`.
6. El backend usa OpenAI solo para texto.
7. El frontend manda ese texto a `/api/tts`.
8. El backend genera o recupera MP3 con Edge-TTS.

## Edge-TTS

Instala Edge-TTS en la maquina donde corre el backend:

```bash
pip install edge-tts
```

Genera los audios base:

```bash
cd backend
npm run generate:audio
```

Voces usadas:

- `es-VE-PaolaNeural`
- `es-VE-SebastianNeural`

## Backend

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Variables principales:

```text
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
OPENAI_ECONOMY_MODEL=gpt-4.1-mini
EDGE_TTS_BIN=edge-tts
AUDIO_CACHE_DIR=../public/audio/commentary
```

## Frontend

```bash
npm install
npm run dev
```

La URL local por defecto es `http://127.0.0.1:5173/`.

## Checklist de pruebas

- Abrir Bingo 90 y cantar 10 bolas sin repetidas.
- Activar Offline mode y verificar que no se llame `/api/ai/commentary`.
- Cambiar `public/data/animalitos.json`, recargar y verificar nueva etiqueta.
- Cambiar voz Paola/Sebastian y verificar ruta `/audio/{voz}/{n}.mp3`.
- Activar IA al 20% y confirmar que no comenta todas las bolas.
- Probar Bingo 75 con patrones linea, X, cruz, marco y carton lleno.
- Probar Modo TV en pantalla grande.
- Ejecutar `npm run build` y `npm test`.

## Docker pendiente

El proyecto todavia no incluye Dockerfile ni docker-compose. La arquitectura ya separa frontend/backend y deja claro donde montar `public/audio` como volumen persistente para una VPS Ubuntu.

## Piper local opcional

La app tambien soporta Piper como proveedor local opcional para comparar calidad contra Microsoft Edge TTS. Piper no esta incluido en el repo: debes instalar el binario y descargar modelos `.onnx` compatibles.

El repositorio original `rhasspy/piper` fue archivado y su README indica que el desarrollo se movio a `OHF-Voice/piper1-gpl`. Para esta app basta con que el comando `piper` exista en PATH o que configures `PIPER_BIN` con la ruta del ejecutable.

Variables esperadas:

```text
PIPER_BIN=C:\ruta\a\piper.exe
PIPER_FEMALE_MODEL=C:\ruta\a\voz-femenina.onnx
PIPER_MALE_MODEL=C:\ruta\a\voz-masculina.onnx
```

Generar audios Piper:

```bash
cd backend
npm run generate:audio:piper
```

Los archivos quedan en:

```text
public/audio/piper-female/{numero}.wav
public/audio/piper-male/{numero}.wav
public/data/ball-phrases.piper.json
```

Piper genera WAV de forma local. Si mas adelante quieres convertirlos a MP3, instala `ffmpeg` y podemos agregar una conversion automatica. Mientras tanto el navegador reproduce WAV sin problema, y la UI permite elegir `Piper local femenino` o `Piper local masculino` para comparar.
