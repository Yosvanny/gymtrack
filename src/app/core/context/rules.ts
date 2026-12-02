/**
 * Reglas de contexto de GymTrack. Son funciones puras: reciben las variables de contexto
 * y devuelven qué debe hacer la app. Se prueban con `npm run test:unit`.
 */

/** Variables de contexto. `null` significa "todavía no se sabe". */
export interface AppContext {
  /** true si la ubicación actual está dentro del radio del gimnasio guardado. */
  inGym: boolean | null;
  /** Hay conexión a internet. */
  online: boolean;
  /** Nivel de batería de 0 a 1. */
  batteryLevel: number | null;
  charging: boolean | null;
}

export type RuleId = 'R1' | 'R2' | 'R3';

export interface Rule {
  id: RuleId;
  name: string;
  condition: string;
  effect: string;
  applies: (ctx: AppContext) => boolean;
}

export const LOW_BATTERY = 0.2;

export const RULES: Rule[] = [
  {
    id: 'R1',
    name: 'Registrar asistencia',
    condition: 'En el gimnasio Y con conexión',
    effect: 'Se habilita el botón "Registrar asistencia", que se guarda en el servidor.',
    applies: (ctx) => ctx.inGym === true && ctx.online,
  },
  {
    id: 'R2',
    name: 'Modo gimnasio',
    condition: 'En el gimnasio',
    effect: 'Inicio muestra la tarjeta "Estás en tu gimnasio" con la rutina del día.',
    applies: (ctx) => ctx.inGym === true,
  },
  {
    id: 'R3',
    name: 'Ahorro de batería',
    condition: `Batería menor a ${LOW_BATTERY * 100} % Y sin cargar`,
    effect: 'Se pausa el acelerómetro y no se muestra el video de bienvenida.',
    applies: (ctx) => ctx.batteryLevel !== null && ctx.batteryLevel < LOW_BATTERY && ctx.charging !== true,
  },
];

export interface Decisions {
  checkIn: boolean;
  gymMode: boolean;
  powerSaving: boolean;
  /** Reglas que se cumplen ahora. */
  active: RuleId[];
  /** Por qué no se puede registrar asistencia (null si sí se puede). */
  checkInBlockedReason: string | null;
}

export function decide(ctx: AppContext): Decisions {
  const active = RULES.filter((rule) => rule.applies(ctx)).map((rule) => rule.id);
  const checkIn = active.includes('R1');
  let checkInBlockedReason: string | null = null;
  if (!checkIn) {
    if (ctx.inGym === null) checkInBlockedReason = 'Guarda tu gimnasio y activa la ubicación.';
    else if (!ctx.inGym) checkInBlockedReason = 'Solo se puede registrar estando en tu gimnasio.';
    else checkInBlockedReason = 'Se necesita conexión para registrarla en el servidor.';
  }
  return { checkIn, gymMode: active.includes('R2'), powerSaving: active.includes('R3'), active, checkInBlockedReason };
}
