import { useCallback, useEffect, useRef } from "react";
import { bingoAudio } from "../services/bingoAudio";

interface UseBingoAudioOptions {
  enabled: boolean;
}

export function useBingoAudio({ enabled }: UseBingoAudioOptions) {
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  useEffect(() => {
    if (enabled) bingoAudio.preload(30);
  }, [enabled]);

  const announceNumber = useCallback((n: number) => {
    if (!enabledRef.current) return;
    bingoAudio.playNumber(n);
  }, []);

  const announceBingo = useCallback(() => {
    if (!enabledRef.current) return;
    bingoAudio.playBingo();
  }, []);

  const announceLinea = useCallback(() => {
    if (!enabledRef.current) return;
    bingoAudio.playLinea();
  }, []);

  const announceInicio = useCallback(() => {
    if (!enabledRef.current) return;
    bingoAudio.playInicio();
  }, []);

  return { announceNumber, announceBingo, announceLinea, announceInicio };
}
