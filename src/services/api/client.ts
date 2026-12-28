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
  data?: Record<string, unknown>;
}

function getRecordValue(
  source: unknown,
  key: string
): unknown {
  if (source && typeof source === 'object' && !Array.isArray(source)) {
    return (source as Record<string, unknown>)[key];
  }
  return undefined;
}

export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<LaravelErrorPayload>;
    const status = axiosError.response?.status ?? null;
    const payload = axiosError.response?.data;
    const retryAfterHeader = axiosError.response?.headers?.['retry-after'];
    const payloadRetryAfter =
      getRecordValue(payload?.data, 'retry_after') ??
      getRecordValue(payload?.errors, 'retry_after');

    const retryAfter =
      typeof payloadRetryAfter === 'number'
        ? payloadRetryAfter
        : retryAfterHeader
          ? Number(retryAfterHeader) || undefined
          : undefined;

    const isFakeEmail = Boolean(
      getRecordValue(payload?.data, 'is_fake_email') ??
        getRecordValue(payload?.errors, 'is_fake_email')
    );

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
      data: payload?.data,
      retryAfter,
      isFakeEmail: isFakeEmail || undefined,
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

    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      delete config.headers['Content-Type'];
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
