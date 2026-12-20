const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');

export function apiUrl(path) {
  const baseUrl = configuredApiUrl || (import.meta.env.DEV ? '' : null);
  if (baseUrl === null) {
    throw new Error('VITE_API_URL must be configured for the deployed client.');
  }

  return `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function apiRequest(path, options) {
  const response = await fetch(apiUrl(path), options);
  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error(`The API returned an invalid response (${response.status}).`);
  }

  if (!response.ok) {
    throw new Error(data?.error || `API request failed (${response.status}).`);
  }

  return data;
}
