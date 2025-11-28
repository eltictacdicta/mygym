import storageService, { STORAGE_KEYS } from './storageService';
import { Routine, RoutineInput } from '../../types';

class RoutineStorage {
  // Obtener todas las rutinas
  async getAllRoutines(): Promise<Routine[]> {
    const routines = await storageService.getItem<Routine[]>(
      STORAGE_KEYS.ROUTINES
    );
    return routines || [];
  }

  // Obtener una rutina por ID
  async getRoutineById(routineId: string): Promise<Routine | null> {
    const routines = await this.getAllRoutines();
    return routines.find((r) => r.id === routineId) || null;
  }

  // Guardar una rutina
  async saveRoutine(routineInput: RoutineInput, routineId?: string): Promise<Routine> {
    const routines = await this.getAllRoutines();
    const now = new Date().toISOString();

    const routine: Routine = {
      id: routineId || `routine_${Date.now()}`,
      ...routineInput,
      createdAt: routineId ? (await this.getRoutineById(routineId))?.createdAt || now : now,
      updatedAt: now,
    };

    const existingIndex = routines.findIndex((r) => r.id === routine.id);
    if (existingIndex >= 0) {
      routines[existingIndex] = routine;
    } else {
      routines.push(routine);
    }

    await storageService.setItem(STORAGE_KEYS.ROUTINES, routines);
    return routine;
  }

  // Eliminar una rutina
  async deleteRoutine(routineId: string): Promise<void> {
    const routines = await this.getAllRoutines();
    const filtered = routines.filter((r) => r.id !== routineId);
    await storageService.setItem(STORAGE_KEYS.ROUTINES, filtered);
  }

  // Buscar rutinas por nombre
  async searchRoutines(query: string): Promise<Routine[]> {
    const routines = await this.getAllRoutines();
    const lowerQuery = query.toLowerCase();

    return routines.filter(
      (r) =>
        r.name.toLowerCase().includes(lowerQuery) ||
        r.description?.toLowerCase().includes(lowerQuery)
    );
  }

  // Obtener rutinas más recientes
  async getRecentRoutines(limit: number = 5): Promise<Routine[]> {
    const routines = await this.getAllRoutines();
    return routines
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, limit);
  }

  // Duplicar una rutina
  async duplicateRoutine(routineId: string, newName?: string): Promise<Routine> {
    const routine = await this.getRoutineById(routineId);
    if (!routine) {
      throw new Error('Routine not found');
    }

    const duplicatedRoutine: RoutineInput = {
      name: newName || `${routine.name} (Copia)`,
      description: routine.description,
      exercises: routine.exercises.map((ex) => ({ ...ex })),
      color: routine.color,
    };

    return await this.saveRoutine(duplicatedRoutine);
  }
}

export default new RoutineStorage();


