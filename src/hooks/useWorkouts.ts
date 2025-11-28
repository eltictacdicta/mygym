import { useState, useEffect, useCallback } from 'react';
import { Workout, WorkoutInput } from '../types';
import { workoutStorage, historyStorage } from '../services/storage';
import { format } from 'date-fns';

export const useWorkouts = (initialDate?: string) => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(
    initialDate || format(new Date(), 'yyyy-MM-dd')
  );

  // Cargar entrenamientos del mes actual
  const loadWorkouts = useCallback(async (month?: string) => {
    try {
      setLoading(true);
      setError(null);
      const monthToLoad = month || currentMonth;
      const monthWorkouts = await workoutStorage.getWorkoutsByMonth(monthToLoad);
      setWorkouts(monthWorkouts);
    } catch (err) {
      setError('Error al cargar entrenamientos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [currentMonth]);

  // Cargar al montar y cuando cambia el mes
  useEffect(() => {
    loadWorkouts();
  }, [currentMonth]);

  // Cambiar mes
  const changeMonth = useCallback((newMonth: string) => {
    setCurrentMonth(newMonth);
  }, []);

  // Obtener entrenamientos de una fecha específica
  const getWorkoutsByDate = useCallback(async (date: string): Promise<Workout[]> => {
    try {
      return await workoutStorage.getWorkoutsByDate(date);
    } catch (err) {
      console.error('Error getting workouts by date:', err);
      return [];
    }
  }, []);

  // Obtener un entrenamiento por ID
  const getWorkoutById = useCallback(async (workoutId: string): Promise<Workout | null> => {
    try {
      return await workoutStorage.getWorkoutById(workoutId);
    } catch (err) {
      console.error('Error getting workout by ID:', err);
      return null;
    }
  }, []);

  // Guardar entrenamiento
  const saveWorkout = useCallback(async (
    workoutInput: WorkoutInput,
    workoutId?: string
  ): Promise<Workout> => {
    try {
      setError(null);
      const savedWorkout = await workoutStorage.saveWorkout(workoutInput, workoutId);
      
      // Actualizar historial si el entrenamiento está completado
      if (savedWorkout.completed) {
        await historyStorage.updateHistoryFromWorkout(savedWorkout);
      }
      
      await loadWorkouts();
      return savedWorkout;
    } catch (err) {
      setError('Error al guardar entrenamiento');
      throw err;
    }
  }, [loadWorkouts]);

  // Eliminar entrenamiento
  const deleteWorkout = useCallback(async (workoutId: string): Promise<void> => {
    try {
      await workoutStorage.deleteWorkout(workoutId);
      await historyStorage.removeWorkoutFromHistory(workoutId);
      await loadWorkouts();
    } catch (err) {
      setError('Error al eliminar entrenamiento');
      throw err;
    }
  }, [loadWorkouts]);

  // Marcar como completado
  const markCompleted = useCallback(async (workoutId: string, completed: boolean): Promise<void> => {
    try {
      await workoutStorage.markWorkoutCompleted(workoutId, completed);
      
      // Actualizar historial
      const workout = await workoutStorage.getWorkoutById(workoutId);
      if (workout && completed) {
        await historyStorage.updateHistoryFromWorkout(workout);
      } else if (workout && !completed) {
        await historyStorage.removeWorkoutFromHistory(workoutId);
      }
      
      await loadWorkouts();
    } catch (err) {
      setError('Error al actualizar entrenamiento');
      throw err;
    }
  }, [loadWorkouts]);

  // Obtener fechas con entrenamientos para el calendario
  const getDatesWithWorkouts = useCallback(async (month: string): Promise<string[]> => {
    try {
      return await workoutStorage.getDatesWithWorkouts(month);
    } catch (err) {
      console.error('Error getting dates with workouts:', err);
      return [];
    }
  }, []);

  return {
    workouts,
    loading,
    error,
    currentMonth,
    changeMonth,
    loadWorkouts,
    getWorkoutsByDate,
    getWorkoutById,
    saveWorkout,
    deleteWorkout,
    markCompleted,
    getDatesWithWorkouts,
  };
};


