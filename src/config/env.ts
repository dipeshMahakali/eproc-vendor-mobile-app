const DEFAULT_API_TIMEOUT_MS = 30000;

function parseTimeout(raw: string | undefined): number {
  if (!raw) {
    return DEFAULT_API_TIMEOUT_MS;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_API_TIMEOUT_MS;
}

const LIVE_WEB_URL = 'https://eproc.sabarcloud.in';

function resolveWebUrl(apiUrl: string): string {
  const explicit = (process.env.EXPO_PUBLIC_WEB_URL ?? '').replace(/\/+$/, '');
  if (explicit) {
    return explicit;
  }
  if (apiUrl) {
    return apiUrl.replace(/\/api$/i, '').replace(/\/+$/, '');
  }
  return LIVE_WEB_URL;
}

const apiUrl = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

export const env = {
  apiUrl,
  webUrl: resolveWebUrl(apiUrl),
  apiTimeout: parseTimeout(process.env.EXPO_PUBLIC_API_TIMEOUT),
} as const;
