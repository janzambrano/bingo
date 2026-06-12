import axios from 'axios';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const CARTESIA_API_URL = 'https://api.cartesia.ai/tts/bytes';
const CARTESIA_VERSION = '2026-03-01';
const VOICE_ID = '44ee10ac-2759-4bdf-8949-25b0b22643de';
const MODEL_ID = process.env.CARTESIA_MODEL_ID || 'sonic-3.5';
const AUDIO_DIR = path.resolve(__dirname, '..', 'public', 'audio', 'cartesia-heberto');
const INPUT_JSON = path.resolve(__dirname, process.argv[2] || 'animalitos-cartesia.json');
const DELAY_MS = 1000;
const FORCE = process.argv.includes('--force');

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getApiKey() {
  const apiKey = process.env.CARTESIA_API_KEY;
  if (!apiKey) throw new Error('Falta CARTESIA_API_KEY en backend/.env');
  return apiKey;
}

function fileNameFor(number) {
  return `${String(number).padStart(3, '0')}.mp3`;
}

function readInput() {
  const raw = fs.readFileSync(INPUT_JSON, 'utf8').replace(/^\uFEFF/, '');
  const entries = JSON.parse(raw);
  if (!Array.isArray(entries)) throw new Error('El JSON debe ser un array de objetos { numero, texto }.');
  return entries.map((entry) => {
    const numero = Number(entry.numero);
    const texto = String(entry.texto || '').trim();
    if (!Number.isInteger(numero) || numero < 1 || numero > 90) throw new Error(`numero inválido: ${entry.numero}`);
    if (!texto) throw new Error(`texto vacío para numero ${numero}`);
    return { numero, texto };
  });
}

function buildPayload(texto) {
  return {
    model_id: MODEL_ID,
    transcript: texto,
    voice: { mode: 'id', id: VOICE_ID },
    output_format: { container: 'mp3', sample_rate: 44100 },
    language: 'es',
    generation_config: { volume: 1, speed: 1 },
  };
}

async function generateAudio({ numero, texto, apiKey }) {
  const outputPath = path.join(AUDIO_DIR, fileNameFor(numero));
  if (!FORCE && fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0) {
    console.log(`Saltando ${fileNameFor(numero)} (ya existe)`);
    return { status: 'skipped', outputPath };
  }

  console.log(`Generando ${fileNameFor(numero)}`);
  const response = await axios.post(CARTESIA_API_URL, buildPayload(texto), {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Cartesia-Version': CARTESIA_VERSION,
      'Content-Type': 'application/json',
    },
    responseType: 'arraybuffer',
    timeout: 60000,
  });

  fs.writeFileSync(outputPath, Buffer.from(response.data));
  return { status: 'generated', outputPath };
}

async function main() {
  const apiKey = getApiKey();
  const entries = readInput();
  fs.mkdirSync(AUDIO_DIR, { recursive: true });

  let generated = 0;
  let skipped = 0;
  let errors = 0;

  for (const [index, entry] of entries.entries()) {
    try {
      const result = await generateAudio({ numero: entry.numero, texto: entry.texto, apiKey });
      if (result.status === 'generated') generated += 1;
      if (result.status === 'skipped') skipped += 1;
    } catch (error) {
      errors += 1;
      const message = error.response?.data ? Buffer.from(error.response.data).toString('utf8') : error.message;
      console.error(`Error en ${fileNameFor(entry.numero)}: ${message}`);
    }
    if (index < entries.length - 1) await sleep(DELAY_MS);
  }

  console.log('\nResumen final');
  console.log(`Total generados: ${generated}`);
  console.log(`Total saltados: ${skipped}`);
  console.log(`Total errores: ${errors}`);
  console.log(`Salida: ${AUDIO_DIR}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
