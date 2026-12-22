export type ValidationErrors = Record<string, string[]>;

export interface ApiMeta {
  request_id?: string;
  timestamp?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  code: number;
  message: string;
  data: T;
  meta?: ApiMeta;
}

export interface ApiError {
  message: string;
  status: number | null;
  code?: string;
  errors?: ValidationErrors | Record<string, unknown>;
  data?: Record<string, unknown>;
  retryAfter?: number;
  isFakeEmail?: boolean;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta?: PaginationMeta;
}
