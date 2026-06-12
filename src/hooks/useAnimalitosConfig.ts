import { useEffect, useState } from 'react';

export type AnimalitosConfig = Record<number, string>;

export const loadAnimalitosConfig = async (): Promise<AnimalitosConfig> => {
  const response = await fetch('/data/animalitos.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error(`No se pudo cargar animalitos.json: ${response.status}`);
  const raw = (await response.json()) as Record<string, string>;
  return Object.fromEntries(
    Object.entries(raw)
      .map(([key, value]) => [Number(key), String(value).trim()] as const)
      .filter(([key, value]) => Number.isInteger(key) && key >= 1 && key <= 90 && value.length > 0),
  );
};

export const useAnimalitosConfig = () => {
  const [animalitosConfig, setAnimalitosConfig] = useState<AnimalitosConfig>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    loadAnimalitosConfig()
      .then((config) => {
        if (active) setAnimalitosConfig(config);
      })
      .catch(() => {
        if (active) setAnimalitosConfig({});
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => { active = false; };
  }, []);

  return { animalitosConfig, loaded };
};
