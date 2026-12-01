import { Component, ElementRef, input, signal, viewChild } from '@angular/core';

/**
 * Comparador "antes / después": dos fotos encimadas y una barra que se arrastra
 * para mostrar más de una o de la otra. Funciona con dedo, mouse y teclado (flechas).
 */
@Component({
  selector: 'app-before-after',
  template: `
    <div
      #box
      class="box"
      role="slider"
      tabindex="0"
      aria-label="Comparar antes y después"
      [attr.aria-valuenow]="position()"
      aria-valuemin="0"
      aria-valuemax="100"
      (pointerdown)="start($event)"
      (pointermove)="move($event)"
      (pointerup)="dragging = false"
      (pointercancel)="dragging = false"
      (keydown.arrowleft)="nudge(-5)"
      (keydown.arrowright)="nudge(5)"
    >
      <img class="after" [src]="after()" alt="Después" draggable="false" />
      <img
        class="before"
        [src]="before()"
        alt="Antes"
        draggable="false"
        [style.clip-path]="'inset(0 ' + (100 - position()) + '% 0 0)'"
      />
      <span class="label left">Antes · {{ beforeLabel() }}</span>
      <span class="label right">Después · {{ afterLabel() }}</span>
      <div class="handle" [style.left.%]="position()">
        <div class="knob">‹ ›</div>
      </div>
    </div>
  `,
  styles: `
    .box {
      position: relative;
      width: 100%;
      max-width: 520px;
      margin: 0 auto;
      aspect-ratio: 3 / 4;
      border-radius: 20px;
      overflow: hidden;
      background: #000;
      touch-action: none;
      user-select: none;
      cursor: ew-resize;
      outline: none;
    }
    img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      pointer-events: none;
    }
    .label {
      position: absolute;
      bottom: 12px;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(0, 0, 0, 0.65);
      color: #fff;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .label.left { left: 12px; }
    .label.right { right: 12px; }
    .handle {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 3px;
      margin-left: -1.5px;
      background: var(--ion-color-primary);
      box-shadow: 0 0 12px rgba(0, 0, 0, 0.6);
    }
    .knob {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 44px;
      height: 44px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: var(--ion-color-primary);
      color: #111;
      font-weight: 800;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.5);
    }
  `,
})
export class BeforeAfterComponent {
  readonly before = input.required<string>();
  readonly after = input.required<string>();
  readonly beforeLabel = input('');
  readonly afterLabel = input('');

  /** Porcentaje del ancho que muestra la foto de "antes". */
  readonly position = signal(50);
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  dragging = false;

  start(event: PointerEvent): void {
    this.dragging = true;
    this.box().nativeElement.setPointerCapture(event.pointerId);
    this.update(event.clientX);
  }

  move(event: PointerEvent): void {
    if (this.dragging) this.update(event.clientX);
  }

  nudge(delta: number): void {
    this.position.update((p) => Math.min(100, Math.max(0, p + delta)));
  }

  private update(clientX: number): void {
    const rect = this.box().nativeElement.getBoundingClientRect();
    const percent = ((clientX - rect.left) / rect.width) * 100;
    this.position.set(Math.round(Math.min(100, Math.max(0, percent))));
  }
}
