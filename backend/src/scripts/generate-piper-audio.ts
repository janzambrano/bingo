import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { writePiperFile } from '../services/piper.service.js';

const root = path.resolve(process.cwd(), '..');
const animalitosPath = path.join(root, 'public', 'data', 'animalitos.json');
const phraseManifestPath = path.join(root, 'public', 'data', 'ball-phrases.piper.json');
const voices = [
  { id: 'piper_female', folder: 'piper-female' },
  { id: 'piper_male', folder: 'piper-male' },
] as const;
const force = process.argv.includes('--force');
const missingFemale = !process.env.PIPER_FEMALE_MODEL && !process.env.PIPER_MODEL;
const missingMale = !process.env.PIPER_MALE_MODEL && !process.env.PIPER_MODEL;
if (missingFemale || missingMale) {
  const missing = [missingFemale ? 'PIPER_FEMALE_MODEL' : '', missingMale ? 'PIPER_MALE_MODEL' : ''].filter(Boolean).join(' and ');
  throw new Error(`Missing Piper model configuration: . Set those env vars, or set PIPER_MODEL to reuse one model for both Piper options.`);
}
const animalitos = JSON.parse(await readFile(animalitosPath, 'utf8').then((raw) => raw.replace(/^\uFEFF/, ''))) as Record<string, string>;
const existingManifest: Record<string, string> = await readFile(phraseManifestPath, 'utf8').then((raw) => JSON.parse(raw.replace(/^\uFEFF/, '')) as Record<string, string>).catch(() => ({}));
const nextManifest: Record<string, string> = {};

const fileExists = async (filePath: string) => access(filePath).then(() => true, () => false);

for (const [number, label] of Object.entries(animalitos)) {
  nextManifest[number] = `Salió el ${number}, ${label}.`;
}

for (const voice of voices) {
  await mkdir(path.join(root, 'public', 'audio', voice.folder), { recursive: true });
  for (const [number, text] of Object.entries(nextManifest)) {
    const outputPath = path.join(root, 'public', 'audio', voice.folder, `${number}.wav`);
    const upToDate = !force && existingManifest[number] === text && await fileExists(outputPath);
    if (upToDate) {
      console.log(`[skip:${voice.id}] ${number}: ${text}`);
      continue;
    }
    console.log(`[write:${voice.id}] ${number}: ${text}`);
    await writePiperFile(text, voice.id, outputPath);
  }
}

await writeFile(phraseManifestPath, JSON.stringify(nextManifest, null, 2), 'utf8');
console.log(`Manifest written: ${phraseManifestPath}`);

