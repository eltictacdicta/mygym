import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Exercise } from '../../types';

// Configuración de WGER API
// Documentación: https://wger.de/api/v2/
// Licencia: AGPL (código abierto)
// No requiere autenticación para lectura
const WGER_CONFIG = {
  BASE_URL: 'https://wger.de/api/v2',
  LANGUAGE_ES: 4, // Español
  LANGUAGE_EN: 2, // Inglés (fallback)
  CACHE_DURATION_MS: 24 * 60 * 60 * 1000, // 24 horas
};

// Claves de caché
const CACHE_KEY = '@wger_exercises_cache';
const CACHE_TIMESTAMP_KEY = '@wger_exercises_cache_timestamp';
const MUSCLES_CACHE_KEY = '@wger_muscles_cache';
const EQUIPMENT_CACHE_KEY = '@wger_equipment_cache';

// Tipos de respuesta de WGER
interface WgerExerciseBase {
  id: number;
  uuid: string;
  name: string;
  exercise_base: number;
  description: string;
  creation_date: string;
  category: number;
  muscles: number[];
  muscles_secondary: number[];
  equipment: number[];
  language: number;
  license: number;
  license_author: string;
  variations: number[];
}

interface WgerExerciseInfo {
  id: number;
  name: string;
  aliases: string[];
  uuid: string;
  exercise_base_id: number;
  description: string;
  created: string;
  category: {
    id: number;
    name: string;
  };
  muscles: Array<{
    id: number;
    name: string;
    name_en: string;
    is_front: boolean;
    image_url_main: string;
    image_url_secondary: string;
  }>;
  muscles_secondary: Array<{
    id: number;
    name: string;
    name_en: string;
    is_front: boolean;
  }>;
  equipment: Array<{
    id: number;
    name: string;
  }>;
  language: {
    id: number;
    short_name: string;
    full_name: string;
  };
  images: Array<{
    id: number;
    uuid: string;
    exercise_base: number;
    image: string;
    is_main: boolean;
  }>;
  videos: Array<{
    id: number;
    uuid: string;
    exercise_base: number;
    video: string;
  }>;
  comments: Array<{
    id: number;
    comment: string;
  }>;
  variations: number | null;
}

interface WgerMuscle {
  id: number;
  name: string;
  name_en: string;
  is_front: boolean;
  image_url_main: string;
  image_url_secondary: string;
}

interface WgerEquipment {
  id: number;
  name: string;
}

interface WgerCategory {
  id: number;
  name: string;
}

interface WgerPaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

class WgerApi {
  private exercises: Exercise[] = [];
  private muscles: Map<number, WgerMuscle> = new Map();
  private equipment: Map<number, WgerEquipment> = new Map();
  private categories: Map<number, WgerCategory> = new Map();
  private isLoaded: boolean = false;

  // Verificar si los datos están en caché y son válidos
  private async isCacheValid(): Promise<boolean> {
    try {
      const timestamp = await AsyncStorage.getItem(CACHE_TIMESTAMP_KEY);
      if (!timestamp) return false;
      
      const cacheTime = parseInt(timestamp, 10);
      const now = Date.now();
      return (now - cacheTime) < WGER_CONFIG.CACHE_DURATION_MS;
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

  // Cargar músculos
  private async loadMuscles(): Promise<void> {
    try {
      const cached = await AsyncStorage.getItem(MUSCLES_CACHE_KEY);
      if (cached) {
        const muscles: WgerMuscle[] = JSON.parse(cached);
        muscles.forEach(m => this.muscles.set(m.id, m));
        return;
      }

      const response = await axios.get<WgerPaginatedResponse<WgerMuscle>>(
        `${WGER_CONFIG.BASE_URL}/muscle/`,
        { params: { limit: 100 } }
      );
      
      response.data.results.forEach(m => this.muscles.set(m.id, m));
      await AsyncStorage.setItem(MUSCLES_CACHE_KEY, JSON.stringify(response.data.results));
    } catch (error) {
      console.error('Error loading muscles:', error);
    }
  }

  // Cargar equipamiento
  private async loadEquipment(): Promise<void> {
    try {
      const cached = await AsyncStorage.getItem(EQUIPMENT_CACHE_KEY);
      if (cached) {
        const equipment: WgerEquipment[] = JSON.parse(cached);
        equipment.forEach(e => this.equipment.set(e.id, e));
        return;
      }

      const response = await axios.get<WgerPaginatedResponse<WgerEquipment>>(
        `${WGER_CONFIG.BASE_URL}/equipment/`,
        { params: { limit: 100 } }
      );
      
      response.data.results.forEach(e => this.equipment.set(e.id, e));
      await AsyncStorage.setItem(EQUIPMENT_CACHE_KEY, JSON.stringify(response.data.results));
    } catch (error) {
      console.error('Error loading equipment:', error);
    }
  }

  // Convertir ejercicio de WGER a nuestro formato
  private convertToExercise(item: WgerExerciseInfo): Exercise {
    // Obtener imágenes
    const images = item.images.map(img => img.image);
    const mainImage = item.images.find(img => img.is_main)?.image || images[0] || '';

    // Obtener músculos
    const targetMuscles = item.muscles.map(m => m.name);
    const secondaryMuscles = item.muscles_secondary.map(m => m.name);

    // Obtener equipamiento
    const equipments = item.equipment.map(e => e.name);

    // Determinar nivel basado en la categoría o descripción
    let level: 'beginner' | 'intermediate' | 'expert' = 'intermediate';
    const descLower = item.description.toLowerCase();
    if (descLower.includes('principiante') || descLower.includes('beginner') || descLower.includes('básico')) {
      level = 'beginner';
    } else if (descLower.includes('avanzado') || descLower.includes('advanced') || descLower.includes('experto')) {
      level = 'expert';
    }

    // Limpiar descripción HTML
    const cleanDescription = item.description
      .replace(/<[^>]*>/g, '') // Eliminar tags HTML
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .trim();

    // Dividir descripción en instrucciones
    const instructions = cleanDescription
      .split(/\n|\.(?=\s)/)
      .map(s => s.trim())
      .filter(s => s.length > 10);

    return {
      exerciseId: `wger_${item.id}`,
      name: item.name,
      imageUrl: mainImage,
      equipments: equipments.length > 0 ? equipments : ['Sin equipo'],
      bodyParts: [item.category?.name || 'General'],
      targetMuscles: targetMuscles.length > 0 ? targetMuscles : ['General'],
      secondaryMuscles: secondaryMuscles,
      instructions: instructions.length > 0 ? instructions : [cleanDescription || 'Sin instrucciones disponibles'],
      level: level,
      force: null,
      mechanic: null,
      category: item.category?.name || 'General',
      images: images.length > 0 ? images : [],
    };
  }

  // Cargar todos los ejercicios desde WGER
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
        console.log(`Loaded ${cached.length} exercises from cache (WGER)`);
        return cached;
      }
    }

    // Cargar datos auxiliares
    await Promise.all([this.loadMuscles(), this.loadEquipment()]);

    // Cargar ejercicios desde WGER
    try {
      console.log('Fetching exercises from WGER API (Spanish)...');
      
      const allExercises: Exercise[] = [];
      let nextUrl: string | null = `${WGER_CONFIG.BASE_URL}/exerciseinfo/?language=${WGER_CONFIG.LANGUAGE_ES}&limit=100`;
      
      // Paginar para obtener todos los ejercicios
      while (nextUrl) {
        const response = await axios.get<WgerPaginatedResponse<WgerExerciseInfo>>(nextUrl);
        
        const converted = response.data.results
          .filter(ex => ex.name && ex.name.trim().length > 0) // Solo ejercicios con nombre
          .map(ex => this.convertToExercise(ex));
        
        allExercises.push(...converted);
        nextUrl = response.data.next;
        
        // Limitar a 500 ejercicios máximo para evitar tiempos de carga largos
        if (allExercises.length >= 500) {
          break;
        }
      }

      // Si no hay suficientes en español, cargar algunos en inglés
      if (allExercises.length < 50) {
        console.log('Not enough Spanish exercises, loading English as fallback...');
        let enUrl: string | null = `${WGER_CONFIG.BASE_URL}/exerciseinfo/?language=${WGER_CONFIG.LANGUAGE_EN}&limit=100`;
        
        while (enUrl && allExercises.length < 200) {
          const response = await axios.get<WgerPaginatedResponse<WgerExerciseInfo>>(enUrl);
          
          const converted = response.data.results
            .filter(ex => ex.name && ex.name.trim().length > 0)
            .map(ex => this.convertToExercise(ex));
          
          allExercises.push(...converted);
          enUrl = response.data.next;
        }
      }

      // Guardar en caché
      await this.saveToCache(allExercises);
      
      this.exercises = allExercises;
      this.isLoaded = true;
      
      console.log(`Loaded ${allExercises.length} exercises from WGER`);
      return allExercises;
    } catch (error) {
      console.error('Error fetching exercises from WGER:', error);
      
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
      ex.category.toLowerCase().includes(lowerQuery) ||
      ex.equipments.some((e) => e.toLowerCase().includes(lowerQuery))
    );
  }

  // Obtener ejercicios por parte del cuerpo / músculo
  async getExercisesByBodyPart(bodyPart: string): Promise<Exercise[]> {
    await this.loadAllExercises();
    const lowerBodyPart = bodyPart.toLowerCase();
    
    // Mapeo de nombres comunes a categorías de WGER
    const bodyPartMap: Record<string, string[]> = {
      'chest': ['pecho', 'chest', 'pectoral'],
      'back': ['espalda', 'back', 'dorsal', 'lats'],
      'legs': ['piernas', 'legs', 'cuádriceps', 'quadriceps', 'glúteos', 'gluteus', 'isquiotibiales', 'hamstrings'],
      'shoulders': ['hombros', 'shoulders', 'deltoides', 'deltoid'],
      'arms': ['brazos', 'arms', 'bíceps', 'biceps', 'tríceps', 'triceps', 'antebrazos', 'forearms'],
      'cardio': ['cardio', 'cardiovascular', 'aeróbico'],
      'abs': ['abdominales', 'abs', 'core', 'oblicuos'],
    };
    
    const searchTerms = bodyPartMap[lowerBodyPart] || [lowerBodyPart];
    
    return this.exercises.filter((ex) =>
      searchTerms.some(term =>
        ex.bodyParts.some((bp) => bp.toLowerCase().includes(term)) ||
        ex.targetMuscles.some((m) => m.toLowerCase().includes(term)) ||
        ex.category.toLowerCase().includes(term)
      )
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

  // Obtener un ejercicio por ID
  async getExerciseById(exerciseId: string): Promise<Exercise | null> {
    await this.loadAllExercises();
    return this.exercises.find((ex) => ex.exerciseId === exerciseId) || null;
  }

  // Obtener lista de músculos disponibles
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

  // Verificar si está configurado (siempre true, no requiere API key)
  isConfigured(): boolean {
    return true;
  }

  // Limpiar caché
  async clearCache(): Promise<void> {
    try {
      await AsyncStorage.removeItem(CACHE_KEY);
      await AsyncStorage.removeItem(CACHE_TIMESTAMP_KEY);
      await AsyncStorage.removeItem(MUSCLES_CACHE_KEY);
      await AsyncStorage.removeItem(EQUIPMENT_CACHE_KEY);
      this.exercises = [];
      this.isLoaded = false;
      this.muscles.clear();
      this.equipment.clear();
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }

  // Forzar recarga
  async forceRefresh(): Promise<Exercise[]> {
    await this.clearCache();
    return this.loadAllExercises(true);
  }
}

export default new WgerApi();




