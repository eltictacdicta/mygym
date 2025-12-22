import storageService, { STORAGE_KEYS } from './storageService';
import { Routine, RoutineInput } from '../../types';
import { DEFAULT_ROUTINES, DEFAULT_ROUTINE_IDS } from '../../config/defaultRoutines';

// Clave para saber si las rutinas predefinidas ya fueron cargadas
const ROUTINES_INITIALIZED_KEY = '@mygym:routines_initialized';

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

  // Verificar si las rutinas predefinidas ya fueron cargadas
  async areDefaultRoutinesInitialized(): Promise<boolean> {
    const initialized = await storageService.getItem<boolean>(ROUTINES_INITIALIZED_KEY);
    return initialized === true;
  }

  // Marcar rutinas como inicializadas
  async setDefaultRoutinesInitialized(): Promise<void> {
    await storageService.setItem(ROUTINES_INITIALIZED_KEY, true);
  }

  // Inicializar rutinas predefinidas (solo la primera vez)
  async initializeDefaultRoutines(): Promise<{ initialized: boolean; count: number }> {
    const alreadyInitialized = await this.areDefaultRoutinesInitialized();
    
    if (alreadyInitialized) {
      console.log('Rutinas ya inicializadas, verificando rutinas faltantes...');
      const result = await this.syncDefaultRoutines();
      return { initialized: false, count: result.added };
    }

    console.log('Primera ejecución, cargando rutinas predefinidas...');
    
    const now = new Date().toISOString();
    let count = 0;

    for (const defaultRoutine of DEFAULT_ROUTINES) {
      const routine: Routine = {
        id: defaultRoutine.id,
        name: defaultRoutine.name,
        description: defaultRoutine.description,
        exercises: defaultRoutine.exercises,
        color: defaultRoutine.color,
        createdAt: now,
        updatedAt: now,
      };

      const routines = await this.getAllRoutines();
      routines.push(routine);
      await storageService.setItem(STORAGE_KEYS.ROUTINES, routines);
      count++;
    }

    console.log(`Se guardaron ${count} rutinas predefinidas`);
    await this.setDefaultRoutinesInitialized();
    
    return { initialized: true, count };
  }

  // Sincronizar rutinas predefinidas (agrega las que falten)
  async syncDefaultRoutines(): Promise<{ added: number; missing: string[] }> {
    const savedRoutines = await this.getAllRoutines();
    const savedIds = new Set(savedRoutines.map(r => r.id));
    
    // Encontrar rutinas predefinidas que no están guardadas
    const missingIds = DEFAULT_ROUTINE_IDS.filter(id => !savedIds.has(id));
    
    if (missingIds.length === 0) {
      console.log('Todas las rutinas predefinidas ya están guardadas');
      return { added: 0, missing: [] };
    }

    console.log(`Faltan ${missingIds.length} rutinas predefinidas, agregándolas...`);
    
    const now = new Date().toISOString();
    let added = 0;

    for (const id of missingIds) {
      const defaultRoutine = DEFAULT_ROUTINES.find(r => r.id === id);
      if (defaultRoutine) {
        const routine: Routine = {
          id: defaultRoutine.id,
          name: defaultRoutine.name,
          description: defaultRoutine.description,
          exercises: defaultRoutine.exercises,
          color: defaultRoutine.color,
          createdAt: now,
          updatedAt: now,
        };

        const routines = await this.getAllRoutines();
        routines.push(routine);
        await storageService.setItem(STORAGE_KEYS.ROUTINES, routines);
        added++;
      }
    }

    console.log(`Se agregaron ${added} rutinas faltantes`);
    return { added, missing: missingIds };
  }

  // Verificar si una rutina es predefinida
  isDefaultRoutine(routineId: string): boolean {
    return DEFAULT_ROUTINE_IDS.includes(routineId);
  }

  // Restaurar una rutina predefinida a su estado original
  async restoreDefaultRoutine(routineId: string): Promise<Routine | null> {
    if (!this.isDefaultRoutine(routineId)) {
      console.log('No es una rutina predefinida');
      return null;
    }

    const defaultRoutine = DEFAULT_ROUTINES.find(r => r.id === routineId);
    if (!defaultRoutine) {
      return null;
    }

    const now = new Date().toISOString();
    const originalRoutine = await this.getRoutineById(routineId);

    const routine: Routine = {
      id: defaultRoutine.id,
      name: defaultRoutine.name,
      description: defaultRoutine.description,
      exercises: defaultRoutine.exercises,
      color: defaultRoutine.color,
      createdAt: originalRoutine?.createdAt || now,
      updatedAt: now,
    };

    const routines = await this.getAllRoutines();
    const existingIndex = routines.findIndex(r => r.id === routineId);
    
    if (existingIndex >= 0) {
      routines[existingIndex] = routine;
    } else {
      routines.push(routine);
    }

    await storageService.setItem(STORAGE_KEYS.ROUTINES, routines);
    console.log(`Rutina "${routine.name}" restaurada a su estado original`);
    
    return routine;
  }
}

export default new RoutineStorage();


