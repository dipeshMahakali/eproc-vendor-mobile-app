const DEFAULT_API_TIMEOUT_MS = 30000;

function parseTimeout(raw: string | undefined): number {
  if (!raw) {
    return DEFAULT_API_TIMEOUT_MS;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_API_TIMEOUT_MS;
}

export const env = {
  apiUrl: (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, ''),
  apiTimeout: parseTimeout(process.env.EXPO_PUBLIC_API_TIMEOUT),
} as const;
