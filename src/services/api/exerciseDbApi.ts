import axios, { AxiosInstance } from 'axios';
import { Exercise } from '../../types';
import exerciseStorage from '../storage/exerciseStorage';

// Configuración legacy - Ya no se usa (reemplazado por free-exercise-db)
const RAPIDAPI_KEY = 'NOT_REQUIRED';
const RAPIDAPI_HOST = 'exercisedb.p.rapidapi.com';
const API_BASE_URL = 'https://exercisedb.p.rapidapi.com';

class ExerciseDbApi {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'X-RapidAPI-Key': RAPIDAPI_KEY,
        'X-RapidAPI-Host': RAPIDAPI_HOST,
      },
      timeout: 10000,
    });
  }

  // Verificar si la API está configurada
  // Siempre devuelve false porque ya no se usa
  isConfigured(): boolean {
    return false;
  }

  // Obtener todos los ejercicios (con paginación)
  async getAllExercises(limit: number = 50, offset: number = 0): Promise<Exercise[]> {
    try {
      const response = await this.client.get('/exercises', {
        params: { limit, offset },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching all exercises:', error);
      throw this.handleError(error);
    }
  }

  // Buscar ejercicios por nombre
  async searchExercises(query: string): Promise<Exercise[]> {
    try {
      const response = await this.client.get('/exercises/name/' + encodeURIComponent(query));
      return response.data;
    } catch (error) {
      console.error('Error searching exercises:', error);
      throw this.handleError(error);
    }
  }

  // Obtener ejercicios por parte del cuerpo
  async getExercisesByBodyPart(bodyPart: string): Promise<Exercise[]> {
    try {
      // La API espera el formato en minúsculas y con espacios como %20
      const formattedBodyPart = bodyPart.toLowerCase().replace(/_/g, ' ');
      const response = await this.client.get('/exercises/bodyPart/' + encodeURIComponent(formattedBodyPart));
      return response.data;
    } catch (error) {
      console.error('Error fetching exercises by body part:', error);
      throw this.handleError(error);
    }
  }

  // Obtener ejercicios por equipamiento
  async getExercisesByEquipment(equipment: string): Promise<Exercise[]> {
    try {
      const response = await this.client.get('/exercises/equipment/' + encodeURIComponent(equipment));
      return response.data;
    } catch (error) {
      console.error('Error fetching exercises by equipment:', error);
      throw this.handleError(error);
    }
  }

  // Obtener ejercicios por músculo objetivo
  async getExercisesByTargetMuscle(muscle: string): Promise<Exercise[]> {
    try {
      const response = await this.client.get('/exercises/target/' + encodeURIComponent(muscle));
      return response.data;
    } catch (error) {
      console.error('Error fetching exercises by target muscle:', error);
      throw this.handleError(error);
    }
  }

  // Obtener un ejercicio por ID
  async getExerciseById(exerciseId: string): Promise<Exercise> {
    try {
      const response = await this.client.get('/exercises/exercise/' + exerciseId);
      return response.data;
    } catch (error) {
      console.error('Error fetching exercise by ID:', error);
      throw this.handleError(error);
    }
  }

  // Obtener lista de partes del cuerpo disponibles
  async getBodyPartsList(): Promise<string[]> {
    try {
      const response = await this.client.get('/exercises/bodyPartList');
      return response.data;
    } catch (error) {
      console.error('Error fetching body parts list:', error);
      throw this.handleError(error);
    }
  }

  // Obtener lista de equipamiento disponible
  async getEquipmentList(): Promise<string[]> {
    try {
      const response = await this.client.get('/exercises/equipmentList');
      return response.data;
    } catch (error) {
      console.error('Error fetching equipment list:', error);
      throw this.handleError(error);
    }
  }

  // Obtener lista de músculos objetivo disponibles
  async getTargetMusclesList(): Promise<string[]> {
    try {
      const response = await this.client.get('/exercises/targetList');
      return response.data;
    } catch (error) {
      console.error('Error fetching target muscles list:', error);
      throw this.handleError(error);
    }
  }

  // Guardar ejercicio localmente después de obtenerlo de la API
  async saveExerciseLocally(exercise: Exercise): Promise<void> {
    try {
      await exerciseStorage.saveExercise(exercise);
    } catch (error) {
      console.error('Error saving exercise locally:', error);
      throw error;
    }
  }

  // Buscar y guardar múltiples ejercicios
  async searchAndSaveExercises(query: string): Promise<Exercise[]> {
    try {
      const exercises = await this.searchExercises(query);
      // No guardar automáticamente, dejar que el usuario elija
      return exercises;
    } catch (error) {
      console.error('Error in searchAndSaveExercises:', error);
      throw error;
    }
  }

  // Manejo de errores
  private handleError(error: any): Error {
    if (axios.isAxiosError(error)) {
      if (error.response) {
        // El servidor respondió con un código de estado fuera del rango 2xx
        const status = error.response.status;
        const message = error.response.data?.message || error.message;
        
        if (status === 401 || status === 403) {
          return new Error('API key inválida o no autorizada. Verifica tu configuración de RapidAPI.');
        } else if (status === 429) {
          return new Error('Límite de solicitudes excedido. Por favor, espera un momento.');
        } else if (status === 404) {
          return new Error('Recurso no encontrado.');
        } else {
          return new Error(`Error del servidor: ${message}`);
        }
      } else if (error.request) {
        // La solicitud se hizo pero no se recibió respuesta
        return new Error('No se pudo conectar con el servidor. Verifica tu conexión a internet.');
      }
    }
    
    return new Error('Error inesperado al comunicarse con la API.');
  }
}

export default new ExerciseDbApi();

