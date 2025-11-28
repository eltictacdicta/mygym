// Registro individual de un ejercicio
export interface ExerciseRecord {
  date: string; // ISO date string
  workoutId: string;
  sets: number;
  reps: number; // Promedio o mejor set
  weight: number; // Peso máximo levantado en ese día
  volume: number; // sets * reps * weight
  notes?: string;
}

// Historial completo de un ejercicio
export interface ExerciseHistory {
  exerciseId: string;
  exerciseName: string;
  records: ExerciseRecord[];
  stats: ExerciseStats;
}

// Estadísticas de un ejercicio
export interface ExerciseStats {
  totalWorkouts: number;
  maxWeight: number;
  averageWeight: number;
  totalVolume: number;
  lastWorkoutDate?: string;
  personalRecords: {
    maxWeight: ExerciseRecord;
    maxVolume: ExerciseRecord;
    maxReps: ExerciseRecord;
  };
}

// Recomendación basada en último registro
export interface ExerciseRecommendation {
  exerciseId: string;
  lastWeight: number;
  lastReps: number;
  lastSets: number;
  lastDate: string;
  suggestedWeight: number; // Puede ser igual o ligeramente superior
  suggestedReps: number;
  suggestedSets: number;
}


