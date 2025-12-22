// Ejercicio en una rutina (plantilla sin peso específico)
// Las alternativas se obtienen de la configuración global (exerciseAlternatives.ts)
export interface RoutineExercise {
  exerciseId: string;
  exerciseName: string;
  sets: number;
  reps: number;
  restTime?: number; // segundos de descanso
  notes?: string;
  order: number;
}

// Rutina predefinida
export interface Routine {
  id: string;
  name: string;
  description?: string;
  exercises: RoutineExercise[];
  color?: string; // Para identificación visual
  createdAt: string;
  updatedAt: string;
}

// Datos para crear/editar una rutina
export interface RoutineInput {
  name: string;
  description?: string;
  exercises: RoutineExercise[];
  color?: string;
}


