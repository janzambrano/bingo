export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '';
export const postJson = async <TBody, TResponse>(path: string, body: TBody): Promise<TResponse> => {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json() as Promise<TResponse>;
};