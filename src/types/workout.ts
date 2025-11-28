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

// Entrenamiento completo
export interface Workout {
  id: string;
  date: string; // ISO date string (YYYY-MM-DD)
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
  exercises: WorkoutExercise[];
  duration?: number;
  notes?: string;
  completed?: boolean;
}


