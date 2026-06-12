import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';

const AUDIO_CACHE_DIR = process.env.AUDIO_CACHE_DIR ?? path.resolve(process.cwd(), '..', 'public', 'audio', 'commentary');
const PIPER_BIN = process.env.PIPER_BIN ?? 'piper';

const modelEnvByVoiceId: Record<string, string[]> = {
  piper_female: ['PIPER_FEMALE_MODEL', 'PIPER_MODEL'],
  piper_male: ['PIPER_MALE_MODEL', 'PIPER_MODEL'],
};

const getModelPath = (voiceId: string) => {
  const candidates = modelEnvByVoiceId[voiceId] ?? ['PIPER_MODEL'];
  const value = candidates.map((name) => process.env[name]).find(Boolean);
  if (!value) {
    throw new Error(`Missing Piper model. Set ${candidates.join(' or ')} to an .onnx voice model path.`);
  }
  return value;
};

const runPiper = (text: string, voiceId: string, outputPath: string) => new Promise<void>((resolve, reject) => {
  const modelPath = getModelPath(voiceId);
  const child = spawn(PIPER_BIN, ['--model', modelPath, '--output_file', outputPath], { stdio: ['pipe', 'ignore', 'pipe'] });
  let stderr = '';
  child.stderr.on('data', (chunk) => { stderr += String(chunk); });
  child.on('error', reject);
  child.on('close', (code) => {
    if (code === 0) resolve();
    else reject(new Error(stderr || `piper exited with code ${code}`));
  });
  child.stdin.end(text);
});

export const createPiperTtsAudio = async (text: string, voiceId: string) => {
  const safeText = text.slice(0, 240).trim();
  const fileName = Buffer.from(`${voiceId}:${safeText}`).toString('base64url');
  const filePath = path.join(AUDIO_CACHE_DIR, `${fileName}.wav`);
  await mkdir(AUDIO_CACHE_DIR, { recursive: true });
  try {
    const cached = await readFile(filePath);
    return `data:audio/wav;base64,${cached.toString('base64')}`;
  } catch {
    await runPiper(safeText, voiceId, filePath);
    const audio = await readFile(filePath);
    return `data:audio/wav;base64,${audio.toString('base64')}`;
  }
};

export const writePiperFile = async (text: string, voiceId: string, outputPath: string) => {
  await mkdir(path.dirname(outputPath), { recursive: true });
  await runPiper(text, voiceId, outputPath);
  await writeFile(`${outputPath}.txt`, text, 'utf8');
};
