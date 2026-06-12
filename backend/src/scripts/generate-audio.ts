import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { writeEdgeTtsFile } from '../services/edgeTts.service.js';

const root = path.resolve(process.cwd(), '..');
const animalitosPath = path.join(root, 'public', 'data', 'animalitos.json');
const phraseManifestPath = path.join(root, 'public', 'data', 'ball-phrases.json');
const voices = ['paola', 'sebastian'] as const;
const force = process.argv.includes('--force');
const animalitos = JSON.parse(await readFile(animalitosPath, 'utf8')) as Record<string, string>;
const existingManifest: Record<string, string> = await readFile(phraseManifestPath, 'utf8').then((raw) => JSON.parse(raw) as Record<string, string>).catch(() => ({}));
const nextManifest: Record<string, string> = {};

const fileExists = async (filePath: string) => access(filePath).then(() => true, () => false);

for (const [number, label] of Object.entries(animalitos)) {
  nextManifest[number] = `Salió el ${number}, ${label}.`;
}

for (const voice of voices) {
  await mkdir(path.join(root, 'public', 'audio', voice), { recursive: true });
  for (const [number, text] of Object.entries(nextManifest)) {
    const outputPath = path.join(root, 'public', 'audio', voice, `${number}.mp3`);
    const upToDate = !force && existingManifest[number] === text && await fileExists(outputPath);
    if (upToDate) {
      console.log(`[skip:${voice}] ${number}: ${text}`);
      continue;
    }
    console.log(`[write:${voice}] ${number}: ${text}`);
    await writeEdgeTtsFile(text, voice, outputPath);
  }
}

await writeFile(phraseManifestPath, JSON.stringify(nextManifest, null, 2), 'utf8');
console.log(`Manifest written: ${phraseManifestPath}`);

