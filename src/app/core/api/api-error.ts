import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';

export type ApiErrorCode = 'VALIDATION_ERROR' | 'NOT_FOUND' | 'SERVER_ERROR' | 'NETWORK_ERROR' | 'TIMEOUT';

/** Error de la API con un mensaje listo para mostrar al usuario. */
export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
    readonly status = 0,
  ) {
    super(message);
  }

  /** true cuando el problema es de conexión y vale la pena reintentar más tarde. */
  get isConnectionProblem(): boolean {
    return this.code === 'NETWORK_ERROR' || this.code === 'TIMEOUT';
  }
}

/** Convierte cualquier error de HttpClient en un ApiError. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof TimeoutError) {
    return new ApiError('TIMEOUT', 'El servidor tardó demasiado en responder.');
  }
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return new ApiError('NETWORK_ERROR', 'No se pudo conectar con el servidor.');
    }
    // El servidor responde { error: { code, message } }
    const body = error.error?.error;
    const code: ApiErrorCode =
      body?.code ?? (error.status === 404 ? 'NOT_FOUND' : error.status === 400 ? 'VALIDATION_ERROR' : 'SERVER_ERROR');
    return new ApiError(code, body?.message ?? `El servidor respondió ${error.status}.`, error.status);
  }
  return new ApiError('SERVER_ERROR', 'Ocurrió un error inesperado.');
}
