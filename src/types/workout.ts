// Ejercicio dentro de un entrenamiento con sets, reps y peso
export interface WorkoutExercise {
  id: string; // ID único para este ejercicio en el workout
  exerciseId: string; // Referencia al ejercicio en la biblioteca
  exerciseName: string;
  sets: ExerciseSet[];
  notes?: string;
  order: number; // Orden en el entrenamiento
}

// Un set individual de un ejercicio
export interface ExerciseSet {
  setNumber: number;
  reps: number;
  weight: number; // en kg
  completed: boolean;
}

// Entrenamiento completo (basado en una rutina)
export interface Workout {
  id: string;
  date: string; // ISO date string (YYYY-MM-DD)
  routineId: string; // Referencia a la rutina usada
  routineName: string; // Nombre de la rutina
  exercises: WorkoutExercise[];
  duration?: number; // en minutos
  notes?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

// Datos para crear/editar un entrenamiento
export interface WorkoutInput {
  date: string;
  routineId: string;
  routineName: string;
  exercises: WorkoutExercise[];
  duration?: number;
  notes?: string;
  completed?: boolean;
}

// Preferencias guardadas por ejercicio en una rutina (peso, reps, series)
export interface ExercisePreference {
  exerciseId: string;
  sets: number;
  reps: number;
  weight: number; // Último peso usado
}

// Preferencias de una rutina completa
export interface RoutinePreferences {
  routineId: string;
  exercisePreferences: ExercisePreference[];
  lastUsed: string; // ISO date string
}


