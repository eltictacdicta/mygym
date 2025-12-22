import storageService, { STORAGE_KEYS } from './storageService';

// Alternativas personalizadas para un ejercicio
export interface CustomAlternative {
  exerciseId: string; // ID del ejercicio principal
  alternativeIds: string[]; // IDs de ejercicios alternativos personalizados
}

class CustomAlternativesStorage {
  // Obtener todas las alternativas personalizadas
  async getAllCustomAlternatives(): Promise<CustomAlternative[]> {
    const data = await storageService.getItem<CustomAlternative[]>(STORAGE_KEYS.CUSTOM_ALTERNATIVES);
    return data || [];
  }

  // Obtener alternativas personalizadas para un ejercicio específico
  async getAlternativesForExercise(exerciseId: string): Promise<string[]> {
    const all = await this.getAllCustomAlternatives();
    const found = all.find(item => item.exerciseId === exerciseId);
    return found?.alternativeIds || [];
  }

  // Agregar una alternativa personalizada
  async addAlternative(exerciseId: string, alternativeId: string): Promise<void> {
    const all = await this.getAllCustomAlternatives();
    const existingIndex = all.findIndex(item => item.exerciseId === exerciseId);

    if (existingIndex >= 0) {
      // Ya existe, agregar si no está incluido
      if (!all[existingIndex].alternativeIds.includes(alternativeId)) {
        all[existingIndex].alternativeIds.push(alternativeId);
      }
    } else {
      // Crear nuevo registro
      all.push({
        exerciseId,
        alternativeIds: [alternativeId],
      });
    }

    await storageService.setItem(STORAGE_KEYS.CUSTOM_ALTERNATIVES, all);
  }

  // Eliminar una alternativa personalizada
  async removeAlternative(exerciseId: string, alternativeId: string): Promise<void> {
    const all = await this.getAllCustomAlternatives();
    const existingIndex = all.findIndex(item => item.exerciseId === exerciseId);

    if (existingIndex >= 0) {
      all[existingIndex].alternativeIds = all[existingIndex].alternativeIds.filter(
        id => id !== alternativeId
      );
      
      // Si no quedan alternativas, eliminar el registro
      if (all[existingIndex].alternativeIds.length === 0) {
        all.splice(existingIndex, 1);
      }
    }

    await storageService.setItem(STORAGE_KEYS.CUSTOM_ALTERNATIVES, all);
  }

  // Establecer todas las alternativas de un ejercicio (reemplazar)
  async setAlternatives(exerciseId: string, alternativeIds: string[]): Promise<void> {
    const all = await this.getAllCustomAlternatives();
    const existingIndex = all.findIndex(item => item.exerciseId === exerciseId);

    if (alternativeIds.length === 0) {
      // Si está vacío, eliminar el registro
      if (existingIndex >= 0) {
        all.splice(existingIndex, 1);
      }
    } else if (existingIndex >= 0) {
      all[existingIndex].alternativeIds = alternativeIds;
    } else {
      all.push({
        exerciseId,
        alternativeIds,
      });
    }

    await storageService.setItem(STORAGE_KEYS.CUSTOM_ALTERNATIVES, all);
  }

  // Limpiar todas las alternativas personalizadas
  async clearAll(): Promise<void> {
    await storageService.setItem(STORAGE_KEYS.CUSTOM_ALTERNATIVES, []);
  }
}

export default new CustomAlternativesStorage();

