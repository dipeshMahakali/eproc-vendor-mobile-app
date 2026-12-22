import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';

import { env } from '@/config/env';
import { secureStorage } from '@/services/storage/secure-storage';

import type { ApiError, ValidationErrors } from './api.types';

type UnauthorizedHandler = () => void | Promise<void>;

let unauthorizedHandler: UnauthorizedHandler | null = null;

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

interface LaravelErrorPayload {
  message?: string;
  errors?: ValidationErrors | Record<string, unknown>;
}

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<LaravelErrorPayload>;
    const status = axiosError.response?.status ?? null;
    const payload = axiosError.response?.data;
    const retryAfterHeader = axiosError.response?.headers?.['retry-after'];
    const payloadRetryAfter =
      payload?.errors &&
      typeof payload.errors === 'object' &&
      !Array.isArray(payload.errors) &&
      typeof (payload.errors as Record<string, unknown>).retry_after === 'number'
        ? ((payload.errors as Record<string, unknown>).retry_after as number)
        : undefined;

    const retryAfter =
      payloadRetryAfter ??
      (retryAfterHeader ? Number(retryAfterHeader) || undefined : undefined);

    let message =
      payload?.message ||
      axiosError.message ||
      'An unexpected network error occurred.';

    if (status === 429 && !payload?.message) {
      message = 'Too many requests. Please wait a moment and try again.';
    }

    return {
      message,
      status,
      code: axiosError.code,
      errors: payload?.errors,
      retryAfter,
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
      status: null,
    };
  }

  return {
    message: 'An unexpected error occurred.',
    status: null,
  };
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: env.apiUrl || undefined,
  timeout: env.apiTimeout,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (!env.apiUrl) {
      return Promise.reject({
        message: 'API base URL is not configured.',
        status: null,
      } satisfies ApiError);
    }

    const token = await secureStorage.getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: unknown) => Promise.reject(normalizeApiError(error))
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    const normalized = normalizeApiError(error);

    if (normalized.status === 401 && unauthorizedHandler) {
      await unauthorizedHandler();
    }

    return Promise.reject(normalized);
  }
);
