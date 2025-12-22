import storageService, { STORAGE_KEYS } from './storageService';
import { Workout, WorkoutInput } from '../../types';
import { format, startOfMonth, endOfMonth, parseISO } from 'date-fns';

class WorkoutStorage {
  // Generar clave para un mes específico
  private getMonthKey(date: string): string {
    const parsedDate = parseISO(date);
    return `${STORAGE_KEYS.WORKOUTS}:${format(parsedDate, 'yyyy-MM')}`;
  }

  // Obtener todos los entrenamientos de un mes
  async getWorkoutsByMonth(date: string): Promise<Workout[]> {
    const monthKey = this.getMonthKey(date);
    const workouts = await storageService.getItem<Workout[]>(monthKey);
    return workouts || [];
  }

  // Obtener todos los entrenamientos
  async getAllWorkouts(): Promise<Workout[]> {
    const keys = await storageService.getAllKeys();
    const workoutKeys = keys.filter((key) =>
      key.startsWith(STORAGE_KEYS.WORKOUTS)
    );

    const allWorkouts: Workout[] = [];
    for (const key of workoutKeys) {
      const workouts = await storageService.getItem<Workout[]>(key);
      if (workouts) {
        allWorkouts.push(...workouts);
      }
    }

    return allWorkouts.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }

  // Obtener entrenamientos por rango de fechas
  async getWorkoutsByDateRange(start: string, end: string): Promise<Workout[]> {
    const allWorkouts = await this.getAllWorkouts();
    const startDate = parseISO(start);
    const endDate = parseISO(end);

    return allWorkouts.filter((workout) => {
      const workoutDate = parseISO(workout.date);
      return workoutDate >= startDate && workoutDate <= endDate;
    });
  }

  // Obtener un entrenamiento por ID
  async getWorkoutById(workoutId: string): Promise<Workout | null> {
    const allWorkouts = await this.getAllWorkouts();
    return allWorkouts.find((w) => w.id === workoutId) || null;
  }

  // Obtener entrenamientos de una fecha específica
  async getWorkoutsByDate(date: string): Promise<Workout[]> {
    const monthWorkouts = await this.getWorkoutsByMonth(date);
    return monthWorkouts.filter((w) => w.date === date);
  }

  // Guardar un entrenamiento
  async saveWorkout(workoutInput: WorkoutInput, workoutId?: string): Promise<Workout> {
    const now = new Date().toISOString();
    const existingWorkout = workoutId ? await this.getWorkoutById(workoutId) : null;
    
    const workout: Workout = {
      id: workoutId || `workout_${Date.now()}`,
      date: workoutInput.date,
      routineId: workoutInput.routineId,
      routineName: workoutInput.routineName,
      exercises: workoutInput.exercises,
      duration: workoutInput.duration,
      notes: workoutInput.notes,
      completed: workoutInput.completed ?? false,
      createdAt: existingWorkout?.createdAt || now,
      updatedAt: now,
    };

    const monthKey = this.getMonthKey(workout.date);
    const monthWorkouts = await this.getWorkoutsByMonth(workout.date);

    const existingIndex = monthWorkouts.findIndex((w) => w.id === workout.id);
    if (existingIndex >= 0) {
      monthWorkouts[existingIndex] = workout;
    } else {
      monthWorkouts.push(workout);
    }

    await storageService.setItem(monthKey, monthWorkouts);
    return workout;
  }

  // Eliminar un entrenamiento
  async deleteWorkout(workoutId: string): Promise<void> {
    const workout = await this.getWorkoutById(workoutId);
    if (!workout) return;

    const monthKey = this.getMonthKey(workout.date);
    const monthWorkouts = await this.getWorkoutsByMonth(workout.date);
    const filtered = monthWorkouts.filter((w) => w.id !== workoutId);

    await storageService.setItem(monthKey, filtered);
  }

  // Marcar entrenamiento como completado
  async markWorkoutCompleted(workoutId: string, completed: boolean): Promise<void> {
    const workout = await this.getWorkoutById(workoutId);
    if (!workout) return;

    workout.completed = completed;
    workout.updatedAt = new Date().toISOString();

    await this.saveWorkout(workout, workout.id);
  }

  // Obtener fechas con entrenamientos (para marcar en calendario)
  async getDatesWithWorkouts(month: string): Promise<string[]> {
    const monthWorkouts = await this.getWorkoutsByMonth(month);
    return [...new Set(monthWorkouts.map((w) => w.date))];
  }

  // Obtener estadísticas de entrenamientos
  async getWorkoutStats(): Promise<{
    totalWorkouts: number;
    completedWorkouts: number;
    totalExercises: number;
    lastWorkoutDate?: string;
  }> {
    const allWorkouts = await this.getAllWorkouts();
    const completed = allWorkouts.filter((w) => w.completed);
    const totalExercises = allWorkouts.reduce(
      (sum, w) => sum + w.exercises.length,
      0
    );

    return {
      totalWorkouts: allWorkouts.length,
      completedWorkouts: completed.length,
      totalExercises,
      lastWorkoutDate: allWorkouts[0]?.date,
    };
  }
}

export default new WorkoutStorage();


