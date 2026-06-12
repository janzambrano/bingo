import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const AUDIO_CACHE_DIR = process.env.AUDIO_CACHE_DIR ?? path.resolve(process.cwd(), '..', 'public', 'audio', 'commentary');
const voiceById: Record<string, string> = {
  paola: 'es-VE-PaolaNeural',
  sebastian: 'es-VE-SebastianNeural',
};

const readAudioAsDataUrl = async (filePath: string) => {
  const audio = await readFile(filePath);
  return `data:audio/mpeg;base64,${audio.toString('base64')}`;
};

const synthesizeMp3 = async (text: string, voiceName: string): Promise<Buffer> => {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text, { rate: '0%', pitch: '+0Hz', volume: '+0%' });
  const chunks: Buffer[] = [];
  return new Promise((resolve, reject) => {
    audioStream.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
    audioStream.on('error', (error) => { tts.close(); reject(error); });
    audioStream.on('end', () => { tts.close(); resolve(Buffer.concat(chunks)); });
    audioStream.on('close', () => {
      if (chunks.length > 0) {
        tts.close();
        resolve(Buffer.concat(chunks));
      }
    });
  });
};

export const createEdgeTtsAudio = async (text: string, voiceId: string) => {
  const safeText = text.slice(0, 240).trim();
  const voice = voiceById[voiceId] ?? voiceById.paola;
  const fileName = Buffer.from(`${voice}:${safeText}`).toString('base64url');
  const filePath = path.join(AUDIO_CACHE_DIR, `${fileName}.mp3`);
  await mkdir(AUDIO_CACHE_DIR, { recursive: true });
  try {
    return await readAudioAsDataUrl(filePath);
  } catch {
    const audio = await synthesizeMp3(safeText, voice);
    await writeFile(filePath, audio);
    return `data:audio/mpeg;base64,${audio.toString('base64')}`;
  }
};

export const writeEdgeTtsFile = async (text: string, voiceId: string, outputPath: string) => {
  const voice = voiceById[voiceId] ?? voiceById.paola;
  await mkdir(path.dirname(outputPath), { recursive: true });
  const audio = await synthesizeMp3(text, voice);
  await writeFile(outputPath, audio);
  await writeFile(`${outputPath}.txt`, text, 'utf8');
};
