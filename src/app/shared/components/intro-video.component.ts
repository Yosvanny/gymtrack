import { Component, ElementRef, OnDestroy, input, signal, viewChild } from '@angular/core';

/** Se muestra solo una vez cada vez que se abre la app (no cada vez que se regresa a Inicio). */
let shownThisLaunch = false;

/**
 * Video corto a pantalla completa que se quita solo después de unos segundos.
 * Si el archivo no existe o no se puede reproducir, se oculta sin molestar al usuario.
 */
@Component({
  selector: 'app-intro-video',
  template: `
    @if (visible()) {
      <div class="overlay" [class.closing]="closing()" (click)="close()">
        <video
          #player
          [src]="src()"
          playsinline
          autoplay
          [muted]="muted()"
          (loadeddata)="start()"
          (ended)="close()"
          (error)="hide()"
        ></video>
        <span class="hint">Toca para saltar</span>
      </div>
    }
  `,
  styles: `
    .overlay {
      position: fixed;
      inset: 0;
      z-index: 2000;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 14px;
      background: rgba(0, 0, 0, 0.92);
      animation: fade-in 0.25s ease;
    }
    .overlay.closing { animation: fade-out 0.4s ease forwards; }
    video {
      width: min(92vw, 520px);
      max-height: 70vh;
      border-radius: 18px;
      background: #000;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6);
    }
    .hint { color: #9a9aa2; font-size: 0.8rem; }
    @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
    @keyframes fade-out { to { opacity: 0; } }
  `,
})
export class IntroVideoComponent implements OnDestroy {
  /** Ruta del video dentro de la carpeta public/. */
  readonly src = input('media/meme.mp4');
  /** Segundos que se muestra como máximo. */
  readonly seconds = input(5);

  private readonly player = viewChild<ElementRef<HTMLVideoElement>>('player');
  readonly visible = signal(!shownThisLaunch);
  readonly closing = signal(false);
  readonly muted = signal(false);
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    shownThisLaunch = true;
  }

  async start(): Promise<void> {
    const video = this.player()?.nativeElement;
    if (!video) return;
    try {
      await video.play();
    } catch {
      // Algunos navegadores no permiten reproducir con sonido sin que el usuario toque la pantalla.
      this.muted.set(true);
      video.muted = true;
      await video.play().catch(() => this.hide());
    }
    this.timer = setTimeout(() => this.close(), this.seconds() * 1000);
  }

  close(): void {
    if (this.closing()) return;
    this.closing.set(true);
    setTimeout(() => this.hide(), 400);
  }

  hide(): void {
    clearTimeout(this.timer);
    this.visible.set(false);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }
}
