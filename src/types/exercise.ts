// Tipos basados en free-exercise-db (GitHub)
// Repositorio: https://github.com/yuhonas/free-exercise-db
// Licencia: CC0 (Dominio Público)

// Estructura del JSON de free-exercise-db
export interface FreeExerciseDbItem {
  id: string;
  name: string;
  force: string | null;
  level: 'beginner' | 'intermediate' | 'expert';
  mechanic: string | null;
  equipment: string | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  category: string;
  images: string[];
}

// Ejercicio normalizado para la app (compatible con el resto del código)
export interface Exercise {
  exerciseId: string;
  name: string;
  imageUrl: string;
  equipments: string[];
  bodyParts: string[];
  targetMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  level: 'beginner' | 'intermediate' | 'expert';
  force?: string | null;
  mechanic?: string | null;
  category: string;
  images: string[];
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
  level: 'beginner' | 'intermediate' | 'expert';
  category: string;
  images: string[];
  savedAt: string;
}

// Filtros para búsqueda
export interface ExerciseFilters {
  bodyPart?: string;
  equipment?: string;
  searchQuery?: string;
}


