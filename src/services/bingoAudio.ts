/**
 * Servicio de audio para el bingo.
 * Reproduce archivos WAV generados por Piper (voz de Heberto El Maracucho).
 * Los archivos deben estar en public/audio/bingo/
 */

const BASE_PATH = "/audio/bingo";

type ExtraKey = "bingo" | "linea" | "inicio" | "repetir" | "pausa" | "fin";

let currentAudio: HTMLAudioElement | null = null;

function getNumberPath(n: number): string {
  return `${BASE_PATH}/n${String(n).padStart(3, "0")}.wav`;
}

function getExtraPath(key: ExtraKey): string {
  return `${BASE_PATH}/${key}.wav`;
}

function play(src: string): Promise<void> {
  return new Promise((resolve) => {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    const audio = new Audio(src);
    currentAudio = audio;
    audio.onended = () => resolve();
    audio.onerror = () => resolve(); // falla silenciosa si no existe el archivo
    audio.play().catch(() => resolve());
  });
}

export const bingoAudio = {
  playNumber: (n: number) => play(getNumberPath(n)),
  playBingo: () => play(getExtraPath("bingo")),
  playLinea: () => play(getExtraPath("linea")),
  playInicio: () => play(getExtraPath("inicio")),
  playRepetir: () => play(getExtraPath("repetir")),
  playPausa: () => play(getExtraPath("pausa")),
  playFin: () => play(getExtraPath("fin")),
  stop: () => {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }
  },
  /** Precarga los primeros N números para evitar latencia */
  preload: (maxNum = 30) => {
    for (let i = 1; i <= maxNum; i++) {
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.href = getNumberPath(i);
      link.as = "audio";
      document.head.appendChild(link);
    }
  },
};
