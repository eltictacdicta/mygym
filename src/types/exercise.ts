// Tipos basados en la API de ExerciseDB
export interface Exercise {
  exerciseId: string;
  name: string;
  imageUrl: string;
  equipments: string[];
  bodyParts: string[];
  gender: 'male' | 'female';
  exerciseType: string;
  targetMuscles: string[];
  secondaryMuscles: string[];
  videoUrl?: string;
  keywords: string[];
  overview: string;
  instructions: string[];
  exerciseTips: string[];
  variations: string[];
  relatedExerciseIds: string[];
  // Campo adicional para saber si está guardado localmente
  savedLocally?: boolean;
  savedAt?: string; // ISO date string
}

// Ejercicio simplificado para la biblioteca local
export interface LocalExercise {
  exerciseId: string;
  name: string;
  imageUrl: string;
  equipments: string[];
  bodyParts: string[];
  targetMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  savedAt: string;
}

// Filtros para búsqueda
export interface ExerciseFilters {
  bodyPart?: string;
  equipment?: string;
  searchQuery?: string;
}


