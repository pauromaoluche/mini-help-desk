import { HttpErrorResponse } from '@angular/common/http';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  code?: string | null;
  data: T;
  errors?: unknown;
}

export interface ApiErrorResponse extends ApiResponse<null> {
  success: false;
  code: string;
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse && error.status === 0) {
    return 'Não foi possível conectar à API. Verifique sua conexão e tente novamente.';
  }

  const body: unknown = error instanceof HttpErrorResponse ? error.error : error;
  if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string' && body.message.trim()) {
    return body.message;
  }

  return fallback;
}
