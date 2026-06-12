export const voiceOptions = [
  { id: 'paola', label: 'Microsoft Paola, femenina', provider: 'edge', folder: 'paola', extension: 'mp3', edgeVoice: 'es-VE-PaolaNeural' },
  { id: 'sebastian', label: 'Microsoft Sebastian, masculino', provider: 'edge', folder: 'sebastian', extension: 'mp3', edgeVoice: 'es-VE-SebastianNeural' },
  { id: 'cartesia_heberto', label: 'Cartesia Heberto El Maracucho', provider: 'cartesia', folder: 'cartesia-heberto', extension: 'mp3', padded: true },
] as const;

export type VoiceId = (typeof voiceOptions)[number]['id'];
export const voiceById = Object.fromEntries(voiceOptions.map((voice) => [voice.id, voice])) as Record<VoiceId, (typeof voiceOptions)[number]>;
