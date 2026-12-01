/** Error con código HTTP. Lo convierte en respuesta JSON el manejador de index.js. */
export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const notFound = (what) => new HttpError(404, 'NOT_FOUND', `${what} no existe.`);
export const invalid = (message) => new HttpError(400, 'VALIDATION_ERROR', message);

/** Convierte el parámetro :id de la URL a número o responde 400. */
export function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw invalid('El id debe ser un número entero positivo.');
  return id;
}
