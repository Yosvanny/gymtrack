import { Injectable, computed, inject, signal } from '@angular/core';
import { Camera } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { ProgressPhoto } from '../models';
import { StorageService } from './storage.service';

const STORAGE_KEY = 'gymtrack.photos';
const FOLDER = 'photos';

export type PhotoSource = 'camera' | 'gallery';

/**
 * Fotos de progreso: se toman con la cámara o se eligen de la galería (Capacitor Camera),
 * el archivo se guarda en la carpeta privada de la app (Capacitor Filesystem)
 * y la lista con fecha y nota en Preferences.
 */
@Injectable({ providedIn: 'root' })
export class ProgressPhotoService {
  private storage = inject(StorageService);
  private readonly _photos = signal<ProgressPhoto[]>([]);
  /** id → dirección para mostrar la imagen en un <img>. */
  private readonly _sources = signal<Record<string, string>>({});

  /** De la más reciente a la más antigua. */
  readonly photos = computed(() => [...this._photos()].sort((a, b) => b.date.localeCompare(a.date)));
  readonly sources = this._sources.asReadonly();

  async load(): Promise<void> {
    const saved = (await this.storage.get<ProgressPhoto[]>(STORAGE_KEY)) ?? [];
    this._photos.set(saved);
    const sources: Record<string, string> = {};
    for (const photo of saved) {
      const src = await this.readSource(photo.path);
      if (src) sources[photo.id] = src;
    }
    this._sources.set(sources);
  }

  /**
   * Abre la cámara o la galería y guarda la foto elegida.
   * Devuelve null si el usuario cancela.
   */
  async add(source: PhotoSource, note: string): Promise<ProgressPhoto | null> {
    const options = { quality: 80, targetWidth: 1080, correctOrientation: true, webUseInput: true };
    let webPath: string | undefined;
    try {
      if (source === 'camera') {
        webPath = (await Camera.takePhoto(options)).webPath;
      } else {
        webPath = (await Camera.chooseFromGallery({ ...options, limit: 1 })).results[0]?.webPath;
      }
    } catch (error) {
      if (this.isCancel(error)) return null;
      throw new Error('No se pudo abrir la cámara o la galería.');
    }
    if (!webPath) return null;

    // Se copia la imagen a la carpeta de la app para que no dependa de la galería.
    const id = crypto.randomUUID();
    const path = `${FOLDER}/${id}.jpeg`;
    const data = await this.toBase64(webPath);
    await Filesystem.writeFile({ path, data, directory: Directory.Data, recursive: true });

    const photo: ProgressPhoto = { id, date: new Date().toISOString(), note: note.trim(), path };
    await this.save([...this._photos(), photo]);
    this._sources.update((s) => ({ ...s, [id]: `data:image/jpeg;base64,${data}` }));
    return photo;
  }

  async updateNote(id: string, note: string): Promise<void> {
    await this.save(this._photos().map((p) => (p.id === id ? { ...p, note: note.trim() } : p)));
  }

  async delete(id: string): Promise<void> {
    const photo = this._photos().find((p) => p.id === id);
    if (!photo) return;
    try {
      await Filesystem.deleteFile({ path: photo.path, directory: Directory.Data });
    } catch {
      // Si el archivo ya no existía, basta con quitarlo de la lista.
    }
    await this.save(this._photos().filter((p) => p.id !== id));
    this._sources.update(({ [id]: _removed, ...rest }) => rest);
  }

  /** En Android se usa la ruta del archivo; en el navegador, el contenido en base64. */
  private async readSource(path: string): Promise<string | null> {
    try {
      if (Capacitor.isNativePlatform()) {
        const { uri } = await Filesystem.getUri({ path, directory: Directory.Data });
        return Capacitor.convertFileSrc(uri);
      }
      const { data } = await Filesystem.readFile({ path, directory: Directory.Data });
      return `data:image/jpeg;base64,${data}`;
    } catch {
      return null;
    }
  }

  private async toBase64(webPath: string): Promise<string> {
    const blob = await (await fetch(webPath)).blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1]);
      reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
      reader.readAsDataURL(blob);
    });
  }

  private isCancel(error: unknown): boolean {
    const message = String((error as Error)?.message ?? error).toLowerCase();
    return message.includes('cancel');
  }

  private async save(list: ProgressPhoto[]): Promise<void> {
    this._photos.set(list);
    await this.storage.set(STORAGE_KEY, list);
  }
}
