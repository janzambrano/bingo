# Cartesia Heberto El Maracucho

Scripts para generar audios de bingo con Cartesia y la voz clonada:

```text
VOICE_ID=44ee10ac-2759-4bdf-8949-25b0b22643de
```

## Configuracion

Crear o actualizar `backend/.env`:

```text
CARTESIA_API_KEY=tu_api_key
CARTESIA_MODEL_ID=sonic-3.5
```

Cartesia exige enviar `Authorization: Bearer <api_key>` y el header `Cartesia-Version`, segun sus convenciones de API. Esta integracion usa `Cartesia-Version: 2026-03-01`.

## Instalar dependencias

```bash
cd backend
npm install axios dotenv
```

## Generar numeros 1-90

```bash
node generate-bingo-audios.js
```

Salida:

```text
public/audio/cartesia-heberto/001.mp3
public/audio/cartesia-heberto/002.mp3
...
public/audio/cartesia-heberto/090.mp3
```

El script no regenera archivos existentes salvo que uses:

```bash
node generate-bingo-audios.js --force
```

## Generar animalitos desde JSON

Editar `backend/animalitos-cartesia.json`:

```json
[
  { "numero": 22, "texto": "¡La 22, los dos paticos!" },
  { "numero": 11, "texto": "¡La 11, el gato!" }
]
```

Ejecutar:

```bash
node generate-animalitos.js animalitos-cartesia.json
```
