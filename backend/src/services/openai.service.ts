import OpenAI from 'openai';

const ECONOMY_COMMENTARY_MODEL = process.env.OPENAI_ECONOMY_MODEL ?? 'gpt-4.1-mini';
const STANDARD_COMMENTARY_MODEL = process.env.OPENAI_MODEL ?? ECONOMY_COMMENTARY_MODEL;

const client = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
const fallback = (ballNumber: number, animalito: string) => `¡${ballNumber}, ${animalito}! Marquen rápido que este bingo viene prendido.`;

export const createCommentary = async (input: { ballNumber: number; animalito: string; level: string; previousPhrases: string[]; economyMode?: boolean }) => {
  if (!client) return fallback(input.ballNumber, input.animalito);
  const model = input.economyMode ? ECONOMY_COMMENTARY_MODEL : STANDARD_COMMENTARY_MODEL;
  const prompt = `Eres un animador profesional de bingo venezolano. Personalidad divertida, espontánea, carismática, venezolana y pícara. Genera una sola frase corta para decir después de cantar una bola; máximo 15 segundos al leer. Nunca cantes números ni animalitos como audio base: eso ya lo hace el sistema local. No repitas frases recientes. No insultes directamente a jugadores. No hagas comentarios racistas, políticos ni sexuales explícitos. Puedes usar humor venezolano, modismos, picardía y burlas amistosas. Nivel permitido: ${input.level}. Última bola: ${input.ballNumber}. Animalito: ${input.animalito}. Historial reciente de frases prohibidas: ${input.previousPhrases.join(' | ')}.`;
  const response = await client.responses.create({
    model,
    input: prompt,
    max_output_tokens: input.economyMode ? 55 : 120,
  });
  return response.output_text?.trim() || fallback(input.ballNumber, input.animalito);
};
