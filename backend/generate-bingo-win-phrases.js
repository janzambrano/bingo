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
const INPUT_PATH = path.resolve(__dirname, 'cartesia-bingo-win-phrases.json');
const OUTPUT_DIR = path.resolve(__dirname, '..', 'public', 'audio', 'cartesia-heberto', 'bingo-win');
const PUBLIC_MANIFEST = path.resolve(__dirname, '..', 'public', 'data', 'cartesia-bingo-win-phrases.json');
const DELAY_MS = 1000;
const FORCE = process.argv.includes('--force');

function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }
function getApiKey() {
  const apiKey = process.env.CARTESIA_API_KEY;
  if (!apiKey) throw new Error('Falta CARTESIA_API_KEY en backend/.env');
  return apiKey;
}
function fileNameFor(index) { return `${String(index + 1).padStart(3, '0')}.mp3`; }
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
async function generatePhrase({ index, text, apiKey }) {
  const fileName = fileNameFor(index);
  const outputPath = path.join(OUTPUT_DIR, fileName);
  if (!FORCE && fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0) {
    console.log(`Saltando ${fileName} (ya existe)`);
    return { status: 'skipped', fileName };
  }
  console.log(`Generando ${fileName}: ${text}`);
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
    console.error(`Error con FFmpeg en ${fileName}: ${err.message}`);
    fs.renameSync(tempPath, outputPath);
  }
  return { status: 'generated', fileName };
}
async function main() {
  const apiKey = getApiKey();
  const phrases = JSON.parse(fs.readFileSync(INPUT_PATH, 'utf8').replace(/^\uFEFF/, ''));
  if (!Array.isArray(phrases)) throw new Error('cartesia-bingo-win-phrases.json debe ser un array de textos.');
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(PUBLIC_MANIFEST), { recursive: true });
  const manifest = [];
  let generated = 0;
  let skipped = 0;
  let errors = 0;
  for (const [index, rawText] of phrases.entries()) {
    const text = String(rawText).trim();
    const fileName = fileNameFor(index);
    if (!text) continue;
    try {
      const result = await generatePhrase({ index, text, apiKey });
      if (result.status === 'generated') generated += 1;
      if (result.status === 'skipped') skipped += 1;
      manifest.push({ id: index + 1, text, file: `/audio/cartesia-heberto/bingo-win/${fileName}` });
    } catch (error) {
      errors += 1;
      const message = error.response?.data ? Buffer.from(error.response.data).toString('utf8') : error.message;
      console.error(`Error en ${fileName}: ${message}`);
    }
    if (index < phrases.length - 1) await sleep(DELAY_MS);
  }
  fs.writeFileSync(PUBLIC_MANIFEST, JSON.stringify(manifest, null, 2));
  console.log('\nResumen final');
  console.log(`Total generados: ${generated}`);
  console.log(`Total saltados: ${skipped}`);
  console.log(`Total errores: ${errors}`);
  console.log(`Manifest: ${PUBLIC_MANIFEST}`);
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; });
