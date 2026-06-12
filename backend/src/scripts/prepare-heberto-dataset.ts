import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ffmpegPath = require('ffmpeg-static') as string;
const ffprobe = require('ffprobe-static') as { path: string };

const datasetRoot = path.resolve(process.cwd(), '..', 'voice-datasets', 'Heberto El Maracucho');
const rawDir = path.join(datasetRoot, 'raw_mp3');
const wavDir = path.join(datasetRoot, 'wav');
const preparedDir = path.join(datasetRoot, 'prepared');
const inventoryPath = path.join(preparedDir, 'inventory.csv');
const metadataTemplatePath = path.join(datasetRoot, 'metadata.template.csv');

const csvEscape = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
const normalizeGuess = (name: string) => name
  .replace(/\.mp3$/i, '')
  .replace(/[-_]+/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();

const run = (bin: string, args: string[], input?: string) => new Promise<string>((resolve, reject) => {
  const child = spawn(bin, args, { stdio: ['pipe', 'pipe', 'pipe'] });
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', (chunk) => { stdout += String(chunk); });
  child.stderr.on('data', (chunk) => { stderr += String(chunk); });
  child.on('error', reject);
  child.on('close', (code) => {
    if (code === 0) resolve(stdout);
    else reject(new Error(stderr || `${bin} exited with code ${code}`));
  });
  if (input) child.stdin.end(input);
  else child.stdin.end();
});

const getDurationSeconds = async (filePath: string) => {
  const output = await run(ffprobe.path, [
    '-v', 'error',
    '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    filePath,
  ]);
  return Number(output.trim());
};

const convertToWav = async (sourcePath: string, outputPath: string) => {
  await run(ffmpegPath, [
    '-y',
    '-i', sourcePath,
    '-ac', '1',
    '-ar', '22050',
    '-sample_fmt', 's16',
    outputPath,
  ]);
};

await mkdir(wavDir, { recursive: true });
await mkdir(preparedDir, { recursive: true });

const files = (await readdir(rawDir)).filter((name) => name.toLowerCase().endsWith('.mp3')).sort((a, b) => a.localeCompare(b));
const inventoryRows = ['id,source_file,wav_file,bytes,duration_seconds,sha1,transcript_guess,needs_exact_transcription'];
const metadataRows: string[] = [];

for (const [index, fileName] of files.entries()) {
  const id = String(index + 1).padStart(4, '0');
  const sourcePath = path.join(rawDir, fileName);
  const wavName = `${id}.wav`;
  const wavPath = path.join(wavDir, wavName);
  const bytes = (await readFile(sourcePath)).length;
  const sha1 = createHash('sha1').update(await readFile(sourcePath)).digest('hex');
  const duration = await getDurationSeconds(sourcePath);
  const guess = normalizeGuess(fileName);
  await convertToWav(sourcePath, wavPath);
  inventoryRows.push([id, fileName, wavName, bytes, duration.toFixed(3), sha1, guess, 'yes'].map(csvEscape).join(','));
  metadataRows.push(`${id}|${guess}`);
  console.log(`${id} ${duration.toFixed(1)}s ${fileName}`);
}

await writeFile(inventoryPath, `${inventoryRows.join('\n')}\n`, 'utf8');
await writeFile(metadataTemplatePath, `${metadataRows.join('\n')}\n`, 'utf8');
console.log(`Inventory: ${inventoryPath}`);
console.log(`Metadata template: ${metadataTemplatePath}`);

