import storageService from './storageService';
import { RoutinePreferences, ExercisePreference, WorkoutExercise } from '../../types';

// Clave para almacenar las preferencias de rutinas
const ROUTINE_PREFERENCES_KEY = '@mygym:routine_preferences';

class RoutinePreferencesStorage {
  // Obtener todas las preferencias de rutinas
  async getAllPreferences(): Promise<Record<string, RoutinePreferences>> {
    const preferences = await storageService.getItem<Record<string, RoutinePreferences>>(
      ROUTINE_PREFERENCES_KEY
    );
    return preferences || {};
  }

  // Obtener preferencias de una rutina específica
  async getRoutinePreferences(routineId: string): Promise<RoutinePreferences | null> {
    const allPreferences = await this.getAllPreferences();
    return allPreferences[routineId] || null;
  }

  // Obtener preferencia de un ejercicio específico en una rutina
  async getExercisePreference(
    routineId: string,
    exerciseId: string
  ): Promise<ExercisePreference | null> {
    const routinePrefs = await this.getRoutinePreferences(routineId);
    if (!routinePrefs) return null;

    return routinePrefs.exercisePreferences.find(
      (ep) => ep.exerciseId === exerciseId
    ) || null;
  }

  // Guardar preferencias de una rutina completa
  async saveRoutinePreferences(preferences: RoutinePreferences): Promise<void> {
    const allPreferences = await this.getAllPreferences();
    allPreferences[preferences.routineId] = preferences;
    await storageService.setItem(ROUTINE_PREFERENCES_KEY, allPreferences);
  }

  // Actualizar preferencias desde un entrenamiento completado
  async updateFromWorkout(
    routineId: string,
    workoutExercises: WorkoutExercise[]
  ): Promise<RoutinePreferences> {
    const existingPrefs = await this.getRoutinePreferences(routineId);
    const now = new Date().toISOString();

    // Crear nuevas preferencias basadas en el entrenamiento
    const exercisePreferences: ExercisePreference[] = workoutExercises.map((exercise) => {
      // Calcular el peso y reps más usados en las series completadas
      const completedSets = exercise.sets.filter((set) => set.completed);
      
      // Si hay series completadas, usar la última; si no, usar valores actuales
      let weight = 0;
      let reps = 10;
      
      if (completedSets.length > 0) {
        // Usar el peso máximo y las reps de la última serie completada
        weight = Math.max(...completedSets.map((s) => s.weight));
        reps = completedSets[completedSets.length - 1].reps;
      } else if (exercise.sets.length > 0) {
        // Si no hay completadas, usar la primera serie como referencia
        weight = exercise.sets[0].weight;
        reps = exercise.sets[0].reps;
      }

      return {
        exerciseId: exercise.exerciseId,
        sets: exercise.sets.length,
        reps,
        weight,
      };
    });

    const newPreferences: RoutinePreferences = {
      routineId,
      exercisePreferences,
      lastUsed: now,
    };

    await this.saveRoutinePreferences(newPreferences);
    return newPreferences;
  }

  // Obtener preferencia de ejercicio o valores por defecto
  async getExercisePreferenceOrDefault(
    routineId: string,
    exerciseId: string,
    defaultSets: number,
    defaultReps: number
  ): Promise<ExercisePreference> {
    const pref = await this.getExercisePreference(routineId, exerciseId);
    
    if (pref) {
      return pref;
    }

    // Devolver valores por defecto si no hay preferencia guardada
    return {
      exerciseId,
      sets: defaultSets,
      reps: defaultReps,
      weight: 0,
    };
  }

  // Actualizar una preferencia individual de ejercicio
  async updateExercisePreference(
    routineId: string,
    exercisePreference: ExercisePreference
  ): Promise<void> {
    let routinePrefs = await this.getRoutinePreferences(routineId);
    
    if (!routinePrefs) {
      routinePrefs = {
        routineId,
        exercisePreferences: [],
        lastUsed: new Date().toISOString(),
      };
    }

    const existingIndex = routinePrefs.exercisePreferences.findIndex(
      (ep) => ep.exerciseId === exercisePreference.exerciseId
    );

    if (existingIndex >= 0) {
      routinePrefs.exercisePreferences[existingIndex] = exercisePreference;
    } else {
      routinePrefs.exercisePreferences.push(exercisePreference);
    }

    await this.saveRoutinePreferences(routinePrefs);
  }

  // Eliminar preferencias de una rutina
  async deleteRoutinePreferences(routineId: string): Promise<void> {
    const allPreferences = await this.getAllPreferences();
    delete allPreferences[routineId];
    await storageService.setItem(ROUTINE_PREFERENCES_KEY, allPreferences);
  }

  // Obtener rutinas ordenadas por uso reciente
  async getRecentlyUsedRoutines(limit: number = 5): Promise<string[]> {
    const allPreferences = await this.getAllPreferences();
    
    return Object.values(allPreferences)
      .sort((a, b) => new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime())
      .slice(0, limit)
      .map((p) => p.routineId);
  }

  // Limpiar todas las preferencias
  async clearAllPreferences(): Promise<void> {
    await storageService.removeItem(ROUTINE_PREFERENCES_KEY);
  }
}

export default new RoutinePreferencesStorage();


