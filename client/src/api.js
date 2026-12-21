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
  const responseBody = await response.text();
  let data;

  if (responseBody) {
    try {
      data = JSON.parse(responseBody);
    } catch {
      const detail = responseBody
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 240);
      const error = new Error(detail
        ? `API returned a non-JSON response: ${detail}`
        : 'API returned an invalid response.');
      error.status = response.status;
      throw error;
    }
  } else {
    const error = new Error('API returned an empty response.');
    error.status = response.status;
    throw error;
  }

  if (!response.ok) {
    const error = new Error(data?.error || `API request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }

  return data;
}
