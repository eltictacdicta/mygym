import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Exercise, FreeExerciseDbItem } from '../../types';

// Configuración para free-exercise-db (GitHub)
// Repositorio: https://github.com/yuhonas/free-exercise-db
// Licencia: CC0 (Dominio Público) - Sin restricciones de uso
const FREE_EXERCISE_DB_CONFIG = {
  // URL base para acceder a los archivos raw de GitHub
  BASE_URL: 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main',
  
  // URL del archivo JSON con todos los ejercicios
  EXERCISES_JSON_URL: 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json',
  
  // Prefijo para las imágenes
  IMAGES_BASE_URL: 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises',
  
  // Tiempo de caché en milisegundos (24 horas)
  CACHE_DURATION_MS: 24 * 60 * 60 * 1000,
  
  // Número máximo de ejercicios a cargar en una sola vez
  BATCH_SIZE: 100,
};

// Claves de caché
const CACHE_KEY = '@free_exercise_db_cache';
const CACHE_TIMESTAMP_KEY = '@free_exercise_db_cache_timestamp';

class FreeExerciseDbApi {
  private exercises: Exercise[] = [];
  private isLoaded: boolean = false;

  // Verificar si los datos están en caché y son válidos
  private async isCacheValid(): Promise<boolean> {
    try {
      const timestamp = await AsyncStorage.getItem(CACHE_TIMESTAMP_KEY);
      if (!timestamp) return false;
      
      const cacheTime = parseInt(timestamp, 10);
      const now = Date.now();
      return (now - cacheTime) < FREE_EXERCISE_DB_CONFIG.CACHE_DURATION_MS;
    } catch {
      return false;
    }
  }

  // Obtener datos de la caché
  private async getFromCache(): Promise<Exercise[] | null> {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        return JSON.parse(cached);
      }
      return null;
    } catch {
      return null;
    }
  }

  // Guardar datos en caché
  private async saveToCache(exercises: Exercise[]): Promise<void> {
    try {
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(exercises));
      await AsyncStorage.setItem(CACHE_TIMESTAMP_KEY, Date.now().toString());
    } catch (error) {
      console.error('Error saving to cache:', error);
    }
  }

  // Convertir item del dataset a nuestro formato Exercise
  private convertToExercise(item: FreeExerciseDbItem): Exercise {
    // Construir URLs de imágenes
    // Las rutas en images ya incluyen el ID, ej: "3_4_Sit-Up/0.jpg"
    const imageUrls = item.images.map(
      (img) => `${FREE_EXERCISE_DB_CONFIG.IMAGES_BASE_URL}/${img}`
    );

    // Mapear categoría a bodyParts
    const bodyParts = this.mapCategoryToBodyParts(item.category, item.primaryMuscles);

    return {
      exerciseId: item.id,
      name: item.name,
      imageUrl: imageUrls[0] || '',
      equipments: item.equipment ? [item.equipment] : ['body weight'],
      bodyParts: bodyParts,
      targetMuscles: item.primaryMuscles,
      secondaryMuscles: item.secondaryMuscles,
      instructions: item.instructions,
      level: item.level,
      force: item.force,
      mechanic: item.mechanic,
      category: item.category,
      images: imageUrls,
    };
  }

  // Mapear categoría a partes del cuerpo
  private mapCategoryToBodyParts(category: string, primaryMuscles: string[]): string[] {
    const categoryMap: Record<string, string> = {
      'strength': 'strength',
      'stretching': 'flexibility',
      'plyometrics': 'plyometrics',
      'strongman': 'strength',
      'powerlifting': 'strength',
      'cardio': 'cardio',
      'olympic weightlifting': 'olympic',
    };

    // Usar los músculos primarios como partes del cuerpo
    const bodyParts = [...primaryMuscles];
    
    // Agregar la categoría mapeada si existe
    if (categoryMap[category.toLowerCase()]) {
      bodyParts.push(categoryMap[category.toLowerCase()]);
    }

    return bodyParts;
  }

  // Cargar todos los ejercicios desde GitHub (o caché)
  async loadAllExercises(forceRefresh: boolean = false): Promise<Exercise[]> {
    // Si ya están cargados en memoria, devolver
    if (this.isLoaded && this.exercises.length > 0 && !forceRefresh) {
      return this.exercises;
    }

    // Verificar caché
    if (!forceRefresh && await this.isCacheValid()) {
      const cached = await this.getFromCache();
      if (cached && cached.length > 0) {
        this.exercises = cached;
        this.isLoaded = true;
        console.log(`Loaded ${cached.length} exercises from cache`);
        return cached;
      }
    }

    // Cargar desde GitHub
    try {
      console.log('Fetching exercises from GitHub...');
      const response = await axios.get<FreeExerciseDbItem[]>(
        FREE_EXERCISE_DB_CONFIG.EXERCISES_JSON_URL,
        { timeout: 30000 }
      );

      const exercises = response.data.map((item) => this.convertToExercise(item));
      
      // Guardar en caché
      await this.saveToCache(exercises);
      
      this.exercises = exercises;
      this.isLoaded = true;
      
      console.log(`Loaded ${exercises.length} exercises from GitHub`);
      return exercises;
    } catch (error) {
      console.error('Error fetching exercises from GitHub:', error);
      
      // Intentar usar caché antigua si falla
      const cached = await this.getFromCache();
      if (cached && cached.length > 0) {
        this.exercises = cached;
        this.isLoaded = true;
        return cached;
      }
      
      throw new Error('No se pudieron cargar los ejercicios. Verifica tu conexión a internet.');
    }
  }

  // Obtener todos los ejercicios (con paginación opcional)
  async getAllExercises(limit: number = 50, offset: number = 0): Promise<Exercise[]> {
    await this.loadAllExercises();
    return this.exercises.slice(offset, offset + limit);
  }

  // Buscar ejercicios por nombre
  async searchExercises(query: string): Promise<Exercise[]> {
    await this.loadAllExercises();
    const lowerQuery = query.toLowerCase();
    
    return this.exercises.filter((ex) =>
      ex.name.toLowerCase().includes(lowerQuery) ||
      ex.targetMuscles.some((m) => m.toLowerCase().includes(lowerQuery)) ||
      ex.category.toLowerCase().includes(lowerQuery)
    );
  }

  // Obtener ejercicios por parte del cuerpo / músculo
  async getExercisesByBodyPart(bodyPart: string): Promise<Exercise[]> {
    await this.loadAllExercises();
    const lowerBodyPart = bodyPart.toLowerCase();
    
    return this.exercises.filter((ex) =>
      ex.bodyParts.some((bp) => bp.toLowerCase().includes(lowerBodyPart)) ||
      ex.targetMuscles.some((m) => m.toLowerCase().includes(lowerBodyPart))
    );
  }

  // Obtener ejercicios por equipamiento
  async getExercisesByEquipment(equipment: string): Promise<Exercise[]> {
    await this.loadAllExercises();
    const lowerEquipment = equipment.toLowerCase();
    
    return this.exercises.filter((ex) =>
      ex.equipments.some((eq) => eq.toLowerCase().includes(lowerEquipment))
    );
  }

  // Obtener ejercicios por músculo objetivo
  async getExercisesByTargetMuscle(muscle: string): Promise<Exercise[]> {
    await this.loadAllExercises();
    const lowerMuscle = muscle.toLowerCase();
    
    return this.exercises.filter((ex) =>
      ex.targetMuscles.some((m) => m.toLowerCase().includes(lowerMuscle))
    );
  }

  // Obtener ejercicios por nivel
  async getExercisesByLevel(level: 'beginner' | 'intermediate' | 'expert'): Promise<Exercise[]> {
    await this.loadAllExercises();
    return this.exercises.filter((ex) => ex.level === level);
  }

  // Obtener ejercicios por categoría
  async getExercisesByCategory(category: string): Promise<Exercise[]> {
    await this.loadAllExercises();
    const lowerCategory = category.toLowerCase();
    
    return this.exercises.filter((ex) =>
      ex.category.toLowerCase() === lowerCategory
    );
  }

  // Obtener un ejercicio por ID
  async getExerciseById(exerciseId: string): Promise<Exercise | null> {
    await this.loadAllExercises();
    return this.exercises.find((ex) => ex.exerciseId === exerciseId) || null;
  }

  // Obtener lista de partes del cuerpo / músculos disponibles
  async getBodyPartsList(): Promise<string[]> {
    await this.loadAllExercises();
    const bodyParts = new Set<string>();
    
    this.exercises.forEach((ex) => {
      ex.targetMuscles.forEach((m) => bodyParts.add(m));
    });
    
    return Array.from(bodyParts).sort();
  }

  // Obtener lista de equipamiento disponible
  async getEquipmentList(): Promise<string[]> {
    await this.loadAllExercises();
    const equipment = new Set<string>();
    
    this.exercises.forEach((ex) => {
      ex.equipments.forEach((eq) => equipment.add(eq));
    });
    
    return Array.from(equipment).sort();
  }

  // Obtener lista de categorías disponibles
  async getCategoriesList(): Promise<string[]> {
    await this.loadAllExercises();
    const categories = new Set<string>();
    
    this.exercises.forEach((ex) => {
      categories.add(ex.category);
    });
    
    return Array.from(categories).sort();
  }

  // Obtener lista de músculos objetivo disponibles
  async getTargetMusclesList(): Promise<string[]> {
    return this.getBodyPartsList();
  }

  // Verificar si está configurado (siempre true para free-exercise-db)
  isConfigured(): boolean {
    return true; // No requiere configuración/API key
  }

  // Obtener estadísticas
  async getStats(): Promise<{
    total: number;
    byLevel: Record<string, number>;
    byCategory: Record<string, number>;
  }> {
    await this.loadAllExercises();
    
    const byLevel: Record<string, number> = {};
    const byCategory: Record<string, number> = {};
    
    this.exercises.forEach((ex) => {
      byLevel[ex.level] = (byLevel[ex.level] || 0) + 1;
      byCategory[ex.category] = (byCategory[ex.category] || 0) + 1;
    });
    
    return {
      total: this.exercises.length,
      byLevel,
      byCategory,
    };
  }

  // Limpiar caché
  async clearCache(): Promise<void> {
    try {
      await AsyncStorage.removeItem(CACHE_KEY);
      await AsyncStorage.removeItem(CACHE_TIMESTAMP_KEY);
      this.exercises = [];
      this.isLoaded = false;
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }

  // Forzar recarga desde GitHub
  async forceRefresh(): Promise<Exercise[]> {
    return this.loadAllExercises(true);
  }
}

export default new FreeExerciseDbApi();

