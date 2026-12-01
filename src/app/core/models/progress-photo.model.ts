/** Foto de progreso guardada en el teléfono. */
export interface ProgressPhoto {
  id: string;
  /** Fecha en que se tomó o agregó (ISO 8601). */
  date: string;
  /** Nota opcional, por ejemplo el peso: "78 kg". */
  note: string;
  /** Ruta del archivo dentro de Directory.Data (photos/<id>.jpeg). */
  path: string;
}
