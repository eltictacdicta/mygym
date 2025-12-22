import { Exercise } from '../../types';
import {
  translateTerms,
  muscleTranslations,
  equipmentTranslations,
  categoryTranslations,
} from '../../config/translations';

// Importar el dataset local traducido
// Este archivo se genera con: node scripts/translateExercises.js
let exercisesData: any = null;

// Intentar cargar el dataset local
try {
  exercisesData = require('../../data/exercises-es.json');
} catch (e) {
  console.warn('Dataset local no encontrado. Ejecuta: node scripts/translateExercises.js');
  exercisesData = { exercises: [] };
}

class LocalExerciseDb {
  private exercises: Exercise[] = [];
  private isLoaded: boolean = false;

  constructor() {
    this.loadExercises();
  }

  private loadExercises(): void {
    if (exercisesData && exercisesData.exercises) {
      this.exercises = exercisesData.exercises.map((ex: any) => {
        // Aplicar traducciones a músculos y equipamiento
        const translatedEquipments = translateTerms(ex.equipments || [], equipmentTranslations);
        const translatedBodyParts = translateTerms(ex.bodyParts || ex.targetMuscles || [], muscleTranslations);
        const translatedTargetMuscles = translateTerms(ex.targetMuscles || [], muscleTranslations);
        const translatedSecondaryMuscles = translateTerms(ex.secondaryMuscles || [], muscleTranslations);
        const translatedCategory = categoryTranslations[ex.category?.toLowerCase()] || ex.category || 'Fuerza';

        return {
          exerciseId: ex.exerciseId,
          name: ex.name,
          imageUrl: ex.imageUrl,
          images: ex.images || [ex.imageUrl],
          equipments: translatedEquipments,
          bodyParts: translatedBodyParts,
          targetMuscles: translatedTargetMuscles,
          secondaryMuscles: translatedSecondaryMuscles,
          instructions: ex.instructions || [],
          level: ex.level || 'intermediate',
          force: ex.force,
          mechanic: ex.mechanic,
          category: translatedCategory,
        };
      });
      this.isLoaded = true;
      console.log(`Loaded ${this.exercises.length} exercises from local dataset (translated)`);
    }
  }

  // Cargar todos los ejercicios
  async loadAllExercises(): Promise<Exercise[]> {
    return this.exercises;
  }

  // Obtener todos los ejercicios (con paginación opcional)
  async getAllExercises(limit: number = 50, offset: number = 0): Promise<Exercise[]> {
    return this.exercises.slice(offset, offset + limit);
  }

  // Buscar ejercicios por nombre (si query está vacío, retorna los primeros 50)
  async searchExercises(query: string): Promise<Exercise[]> {
    if (!query.trim()) {
      return this.exercises.slice(0, 50);
    }
    
    const lowerQuery = query.toLowerCase();
    
    return this.exercises.filter((ex) =>
      ex.name.toLowerCase().includes(lowerQuery) ||
      ex.targetMuscles.some((m) => m.toLowerCase().includes(lowerQuery)) ||
      ex.category.toLowerCase().includes(lowerQuery) ||
      ex.equipments.some((e) => e.toLowerCase().includes(lowerQuery))
    );
  }

  // Obtener ejercicios por parte del cuerpo / músculo
  async getExercisesByBodyPart(bodyPart: string): Promise<Exercise[]> {
    const lowerBodyPart = bodyPart.toLowerCase();
    
    // Mapeo de nombres comunes a músculos (ahora con términos traducidos)
    const bodyPartMap: Record<string, string[]> = {
      'chest': ['pecho', 'chest', 'pectorales'],
      'back': ['espalda', 'dorsales', 'back', 'lats', 'espalda media', 'espalda baja', 'espalda alta'],
      'legs': ['cuádriceps', 'isquiotibiales', 'glúteos', 'pantorrillas', 'piernas', 'aductores', 'abductores'],
      'shoulders': ['hombros', 'shoulders', 'deltoides'],
      'arms': ['bíceps', 'tríceps', 'antebrazos', 'brazos', 'biceps', 'triceps'],
      'abs': ['abdominales', 'oblicuos', 'core', 'abdominals'],
    };
    
    const searchTerms = bodyPartMap[lowerBodyPart] || [lowerBodyPart];
    
    return this.exercises.filter((ex) =>
      searchTerms.some(term =>
        ex.targetMuscles.some((m) => m.toLowerCase().includes(term)) ||
        ex.bodyParts.some((bp) => bp.toLowerCase().includes(term)) ||
        ex.category.toLowerCase().includes(term)
      )
    );
  }

  // Obtener ejercicios por equipamiento
  async getExercisesByEquipment(equipment: string): Promise<Exercise[]> {
    const lowerEquipment = equipment.toLowerCase();
    
    return this.exercises.filter((ex) =>
      ex.equipments.some((eq) => eq.toLowerCase().includes(lowerEquipment))
    );
  }

  // Obtener ejercicios por músculo objetivo
  async getExercisesByTargetMuscle(muscle: string): Promise<Exercise[]> {
    const lowerMuscle = muscle.toLowerCase();
    
    return this.exercises.filter((ex) =>
      ex.targetMuscles.some((m) => m.toLowerCase().includes(lowerMuscle))
    );
  }

  // Obtener un ejercicio por ID
  async getExerciseById(exerciseId: string): Promise<Exercise | null> {
    return this.exercises.find((ex) => ex.exerciseId === exerciseId) || null;
  }

  // Obtener múltiples ejercicios por IDs
  async getExercisesByIds(exerciseIds: string[]): Promise<Exercise[]> {
    return this.exercises.filter((ex) => exerciseIds.includes(ex.exerciseId));
  }

  // Obtener lista de músculos disponibles
  async getBodyPartsList(): Promise<string[]> {
    const muscles = new Set<string>();
    
    this.exercises.forEach((ex) => {
      ex.targetMuscles.forEach((m) => muscles.add(m));
    });
    
    return Array.from(muscles).sort();
  }

  // Obtener lista de equipamiento disponible
  async getEquipmentList(): Promise<string[]> {
    const equipment = new Set<string>();
    
    this.exercises.forEach((ex) => {
      ex.equipments.forEach((eq) => equipment.add(eq));
    });
    
    return Array.from(equipment).sort();
  }

  // Obtener lista de categorías disponibles
  async getCategoriesList(): Promise<string[]> {
    const categories = new Set<string>();
    
    this.exercises.forEach((ex) => {
      categories.add(ex.category);
    });
    
    return Array.from(categories).sort();
  }

  // Obtener lista de músculos objetivo
  async getTargetMusclesList(): Promise<string[]> {
    return this.getBodyPartsList();
  }

  // Verificar si está configurado (siempre true para local)
  isConfigured(): boolean {
    return this.exercises.length > 0;
  }

  // No hay caché que limpiar (es local)
  async clearCache(): Promise<void> {
    // No-op para dataset local
  }

  // Recargar (para desarrollo)
  async forceRefresh(): Promise<Exercise[]> {
    this.loadExercises();
    return this.exercises;
  }

  // Obtener información del dataset
  getDatasetInfo(): { version: string; lastUpdated: string; totalExercises: number } {
    return {
      version: exercisesData?.version || 'unknown',
      lastUpdated: exercisesData?.lastUpdated || 'unknown',
      totalExercises: this.exercises.length,
    };
  }
}

export default new LocalExerciseDb();

