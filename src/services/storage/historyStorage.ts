import storageService, { STORAGE_KEYS } from './storageService';
import {
  ExerciseHistory,
  ExerciseRecord,
  ExerciseStats,
  ExerciseRecommendation,
  Workout,
} from '../../types';

class HistoryStorage {
  // Obtener todo el historial
  async getAllHistory(): Promise<Record<string, ExerciseHistory>> {
    const history = await storageService.getItem<Record<string, ExerciseHistory>>(
      STORAGE_KEYS.HISTORY
    );
    return history || {};
  }

  // Obtener historial de un ejercicio específico
  async getExerciseHistory(exerciseId: string): Promise<ExerciseHistory | null> {
    const allHistory = await this.getAllHistory();
    return allHistory[exerciseId] || null;
  }

  // Actualizar historial después de un entrenamiento
  async updateHistoryFromWorkout(workout: Workout): Promise<void> {
    const allHistory = await this.getAllHistory();

    for (const exercise of workout.exercises) {
      if (!exercise.sets || exercise.sets.length === 0) continue;

      // Calcular estadísticas del ejercicio en este workout
      const completedSets = exercise.sets.filter((s) => s.completed);
      if (completedSets.length === 0) continue;

      const maxWeight = Math.max(...completedSets.map((s) => s.weight));
      const avgReps = completedSets.reduce((sum, s) => sum + s.reps, 0) / completedSets.length;
      const totalVolume = completedSets.reduce(
        (sum, s) => sum + s.weight * s.reps,
        0
      );

      const record: ExerciseRecord = {
        date: workout.date,
        workoutId: workout.id,
        sets: completedSets.length,
        reps: Math.round(avgReps),
        weight: maxWeight,
        volume: totalVolume,
        notes: exercise.notes,
      };

      // Obtener o crear historial del ejercicio
      let exerciseHistory = allHistory[exercise.exerciseId];
      if (!exerciseHistory) {
        exerciseHistory = {
          exerciseId: exercise.exerciseId,
          exerciseName: exercise.exerciseName,
          records: [],
          stats: this.calculateStats([]),
        };
      }

      // Agregar o actualizar registro
      const existingRecordIndex = exerciseHistory.records.findIndex(
        (r) => r.workoutId === workout.id
      );

      if (existingRecordIndex >= 0) {
        exerciseHistory.records[existingRecordIndex] = record;
      } else {
        exerciseHistory.records.push(record);
      }

      // Ordenar registros por fecha (más reciente primero)
      exerciseHistory.records.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      // Recalcular estadísticas
      exerciseHistory.stats = this.calculateStats(exerciseHistory.records);

      allHistory[exercise.exerciseId] = exerciseHistory;
    }

    await storageService.setItem(STORAGE_KEYS.HISTORY, allHistory);
  }

  // Eliminar registro de historial cuando se elimina un workout
  async removeWorkoutFromHistory(workoutId: string): Promise<void> {
    const allHistory = await this.getAllHistory();
    let modified = false;

    for (const exerciseId in allHistory) {
      const history = allHistory[exerciseId];
      const originalLength = history.records.length;
      
      history.records = history.records.filter((r) => r.workoutId !== workoutId);
      
      if (history.records.length !== originalLength) {
        modified = true;
        history.stats = this.calculateStats(history.records);
        
        // Si no quedan registros, eliminar el historial del ejercicio
        if (history.records.length === 0) {
          delete allHistory[exerciseId];
        }
      }
    }

    if (modified) {
      await storageService.setItem(STORAGE_KEYS.HISTORY, allHistory);
    }
  }

  // Calcular estadísticas de un ejercicio
  private calculateStats(records: ExerciseRecord[]): ExerciseStats {
    if (records.length === 0) {
      return {
        totalWorkouts: 0,
        maxWeight: 0,
        averageWeight: 0,
        totalVolume: 0,
        personalRecords: {
          maxWeight: {} as ExerciseRecord,
          maxVolume: {} as ExerciseRecord,
          maxReps: {} as ExerciseRecord,
        },
      };
    }

    const maxWeightRecord = records.reduce((max, r) =>
      r.weight > max.weight ? r : max
    );
    const maxVolumeRecord = records.reduce((max, r) =>
      r.volume > max.volume ? r : max
    );
    const maxRepsRecord = records.reduce((max, r) =>
      r.reps > max.reps ? r : max
    );

    const totalWeight = records.reduce((sum, r) => sum + r.weight, 0);
    const totalVolume = records.reduce((sum, r) => sum + r.volume, 0);

    return {
      totalWorkouts: records.length,
      maxWeight: maxWeightRecord.weight,
      averageWeight: totalWeight / records.length,
      totalVolume,
      lastWorkoutDate: records[0]?.date,
      personalRecords: {
        maxWeight: maxWeightRecord,
        maxVolume: maxVolumeRecord,
        maxReps: maxRepsRecord,
      },
    };
  }

  // Obtener última recomendación para un ejercicio
  async getLastExerciseRecord(exerciseId: string): Promise<ExerciseRecommendation | null> {
    const history = await this.getExerciseHistory(exerciseId);
    if (!history || history.records.length === 0) {
      return null;
    }

    const lastRecord = history.records[0];
    
    // Sugerir un pequeño incremento progresivo (2.5% más de peso)
    const suggestedWeight = Math.round(lastRecord.weight * 1.025 * 2) / 2; // Redondear a 0.5 kg

    return {
      exerciseId,
      lastWeight: lastRecord.weight,
      lastReps: lastRecord.reps,
      lastSets: lastRecord.sets,
      lastDate: lastRecord.date,
      suggestedWeight,
      suggestedReps: lastRecord.reps,
      suggestedSets: lastRecord.sets,
    };
  }

  // Obtener ejercicios más frecuentes
  async getMostFrequentExercises(limit: number = 10): Promise<Array<{
    exerciseId: string;
    exerciseName: string;
    frequency: number;
  }>> {
    const allHistory = await this.getAllHistory();
    
    const exercises = Object.values(allHistory)
      .map((history) => ({
        exerciseId: history.exerciseId,
        exerciseName: history.exerciseName,
        frequency: history.records.length,
      }))
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, limit);

    return exercises;
  }

  // Obtener progreso de un ejercicio (últimos N registros)
  async getExerciseProgress(
    exerciseId: string,
    limit: number = 10
  ): Promise<ExerciseRecord[]> {
    const history = await this.getExerciseHistory(exerciseId);
    if (!history) return [];

    return history.records.slice(0, limit);
  }
}

export default new HistoryStorage();


