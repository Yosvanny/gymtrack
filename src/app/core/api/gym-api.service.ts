import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Observable, firstValueFrom, timeout } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Checkin, CheckinData, Exercise, Routine, RoutineData, WorkoutSession } from '../models';
import { toApiError } from './api-error';

/**
 * Cliente de la API REST de GymTrack.
 * Cada método corresponde a un endpoint de docs/api.md y devuelve una Promise.
 * Si algo falla, lanza un ApiError con un mensaje para el usuario.
 */
@Injectable({ providedIn: 'root' })
export class GymApiService {
  private http = inject(HttpClient);
  /** En Android se usa nativeApiUrl porque "localhost" sería el propio teléfono. */
  private readonly base = Capacitor.isNativePlatform() ? environment.nativeApiUrl : environment.apiUrl;

  // ---------- Salud ----------
  health(): Promise<{ status: string }> {
    return this.send(this.http.get<{ status: string }>(`${this.base}/health`));
  }

  // ---------- Ejercicios ----------
  getExercises(): Promise<Exercise[]> {
    return this.send(this.http.get<Exercise[]>(`${this.base}/exercises`));
  }

  // ---------- Rutinas ----------
  getRoutines(updatedSince?: string): Promise<Routine[]> {
    const params = updatedSince ? { updatedSince } : undefined;
    return this.send(this.http.get<Routine[]>(`${this.base}/routines`, { params }));
  }

  getRoutine(id: number): Promise<Routine> {
    return this.send(this.http.get<Routine>(`${this.base}/routines/${id}`));
  }

  createRoutine(data: RoutineData): Promise<Routine> {
    return this.send(this.http.post<Routine>(`${this.base}/routines`, data));
  }

  replaceRoutine(id: number, data: RoutineData): Promise<Routine> {
    return this.send(this.http.put<Routine>(`${this.base}/routines/${id}`, data));
  }

  patchRoutine(id: number, changes: Partial<RoutineData>): Promise<Routine> {
    return this.send(this.http.patch<Routine>(`${this.base}/routines/${id}`, changes));
  }

  deleteRoutine(id: number): Promise<void> {
    return this.send(this.http.delete<void>(`${this.base}/routines/${id}`));
  }

  // ---------- Entrenamientos ----------
  getSessions(updatedSince?: string): Promise<WorkoutSession[]> {
    const params = updatedSince ? { updatedSince } : undefined;
    return this.send(this.http.get<WorkoutSession[]>(`${this.base}/sessions`, { params }));
  }

  createSession(data: Omit<WorkoutSession, 'id'>): Promise<WorkoutSession> {
    return this.send(this.http.post<WorkoutSession>(`${this.base}/sessions`, data));
  }

  deleteSession(id: number): Promise<void> {
    return this.send(this.http.delete<void>(`${this.base}/sessions/${id}`));
  }

  // ---------- Asistencias ----------
  getCheckins(): Promise<Checkin[]> {
    return this.send(this.http.get<Checkin[]>(`${this.base}/checkins`));
  }

  createCheckin(data: CheckinData): Promise<Checkin> {
    return this.send(this.http.post<Checkin>(`${this.base}/checkins`, data));
  }

  /** Aplica el límite de tiempo y convierte los errores en ApiError. */
  private async send<T>(request: Observable<T>): Promise<T> {
    try {
      return await firstValueFrom(request.pipe(timeout(environment.requestTimeoutMs)));
    } catch (error) {
      throw toApiError(error);
    }
  }
}
