import axios from 'axios';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import ffmpegStatic from 'ffmpeg-static';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const CARTESIA_API_URL = 'https://api.cartesia.ai/tts/bytes';
const CARTESIA_VERSION = '2026-03-01';
const VOICE_ID = '44ee10ac-2759-4bdf-8949-25b0b22643de';
const MODEL_ID = process.env.CARTESIA_MODEL_ID || 'sonic-3.5';
const AUDIO_DIR = path.resolve(__dirname, '..', 'public', 'audio', 'cartesia-heberto');
const BINGO_TEXTS_PATH = path.resolve(__dirname, 'cartesia-bingo-texts.json');
const DELAY_MS = 1000;
const FORCE = process.argv.includes('--force');
const ONLY_ARG = process.argv.find((arg) => arg.startsWith('--only='));
const ONLY_NUMBERS = ONLY_ARG
  ? new Set(ONLY_ARG.slice('--only='.length).split(',').map((value) => Number(value.trim())).filter((value) => Number.isInteger(value) && value >= 1 && value <= 90))
  : null;

const unidades = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
const especiales = { 10: 'diez', 11: 'once', 12: 'doce', 13: 'trece', 14: 'catorce', 15: 'quince', 16: 'dieciséis', 17: 'diecisiete', 18: 'dieciocho', 19: 'diecinueve', 20: 'veinte', 21: 'veintiuno', 22: 'veintidós', 23: 'veintitrés', 24: 'veinticuatro', 25: 'veinticinco', 26: 'veintiséis', 27: 'veintisiete', 28: 'veintiocho', 29: 'veintinueve' };
const decenas = { 30: 'treinta', 40: 'cuarenta', 50: 'cincuenta', 60: 'sesenta', 70: 'setenta', 80: 'ochenta', 90: 'noventa' };

export function numberToSpanish(number) {
  if (!Number.isInteger(number) || number < 1 || number > 90) throw new Error(`numberToSpanish solo soporta enteros del 1 al 90. Recibido: ${number}`);
  if (number < 10) return unidades[number];
  if (especiales[number]) return especiales[number];
  if (decenas[number]) return decenas[number];
  const tens = Math.floor(number / 10) * 10;
  return `${decenas[tens]} y ${unidades[number % 10]}`;
}

function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
function getApiKey() {
  const apiKey = process.env.CARTESIA_API_KEY;
  if (!apiKey) throw new Error('Falta CARTESIA_API_KEY en backend/.env');
  return apiKey;
}
function fileNameFor(number) { return `${String(number).padStart(3, '0')}.mp3`; }
function readBingoTexts() {
  const raw = fs.readFileSync(BINGO_TEXTS_PATH, 'utf8').replace(/^\uFEFF/, '');
  const entries = JSON.parse(raw);
  if (!Array.isArray(entries)) throw new Error('cartesia-bingo-texts.json debe ser un array.');
  return new Map(entries.map((entry) => [Number(entry.numero), String(entry.texto || '').trim()]));
}
function buildPayload(text) {
  return {
    model_id: MODEL_ID,
    transcript: text,
    voice: { mode: 'id', id: VOICE_ID },
    output_format: { container: 'mp3', sample_rate: 44100 },
    language: 'es',
    generation_config: { volume: 1, speed: 1 },
  };
}
async function generateAudio({ number, text, apiKey }) {
  const outputPath = path.join(AUDIO_DIR, fileNameFor(number));
  if (!FORCE && fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0) {
    console.log(`Saltando ${fileNameFor(number)} (ya existe)`);
    return { status: 'skipped', outputPath };
  }
  console.log(`Generando ${fileNameFor(number)}: ${text}`);
  const response = await axios.post(CARTESIA_API_URL, buildPayload(text), {
    headers: { Authorization: `Bearer ${apiKey}`, 'Cartesia-Version': CARTESIA_VERSION, 'Content-Type': 'application/json' },
    responseType: 'arraybuffer',
    timeout: 60000,
  });
  const tempPath = outputPath + '.tmp.mp3';
  fs.writeFileSync(tempPath, Buffer.from(response.data));
  try {
    execSync(`"${ffmpegStatic}" -y -i "${tempPath}" -af "adelay=500|500" "${outputPath}"`, { stdio: 'ignore' });
    fs.unlinkSync(tempPath);
  } catch (err) {
    console.error(`Error con FFmpeg en ${fileNameFor(number)}: ${err.message}`);
    fs.renameSync(tempPath, outputPath);
  }
  return { status: 'generated', outputPath };
}
async function main() {
  const apiKey = getApiKey();
  const bingoTexts = readBingoTexts();
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  let generated = 0;
  let skipped = 0;
  let errors = 0;
  const numbers = ONLY_NUMBERS ? [...ONLY_NUMBERS].sort((a, b) => a - b) : Array.from({ length: 75 }, (_, index) => index + 1);
  for (const [index, number] of numbers.entries()) {
    const text = bingoTexts.get(number) || `¡La número ${numberToSpanish(number)}!`;
    try {
      const result = await generateAudio({ number, text, apiKey });
      if (result.status === 'generated') generated += 1;
      if (result.status === 'skipped') skipped += 1;
    } catch (error) {
      errors += 1;
      const message = error.response?.data ? Buffer.from(error.response.data).toString('utf8') : error.message;
      console.error(`Error en ${fileNameFor(number)}: ${message}`);
    }
    if (index < numbers.length - 1) await sleep(DELAY_MS);
  }
  console.log('\nResumen final');
  console.log(`Total generados: ${generated}`);
  console.log(`Total saltados: ${skipped}`);
  console.log(`Total errores: ${errors}`);
  console.log(`Salida: ${AUDIO_DIR}`);
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; });