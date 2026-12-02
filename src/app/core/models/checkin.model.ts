/** Asistencia al gimnasio registrada en el servidor (regla R1). */
export interface Checkin {
  id: number;
  date: string;
  latitude: number;
  longitude: number;
  distanceM: number;
}

export type CheckinData = Omit<Checkin, 'id' | 'date'>;
