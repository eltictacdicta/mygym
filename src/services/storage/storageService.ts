import AsyncStorage from '@react-native-async-storage/async-storage';

// Claves de almacenamiento
export const STORAGE_KEYS = {
  EXERCISES: '@mygym:exercises',
  WORKOUTS: '@mygym:workouts',
  ROUTINES: '@mygym:routines',
  HISTORY: '@mygym:history',
  SETTINGS: '@mygym:settings',
  APP_INITIALIZED: '@mygym:app_initialized',
  CUSTOM_ALTERNATIVES: '@mygym:custom_alternatives',
};

// Servicio base para operaciones de AsyncStorage
class StorageService {
  // Guardar datos
  async setItem<T>(key: string, value: T): Promise<void> {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
    } catch (error) {
      console.error(`Error saving ${key}:`, error);
      throw error;
    }
  }

  // Obtener datos
  async getItem<T>(key: string): Promise<T | null> {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (error) {
      console.error(`Error reading ${key}:`, error);
      return null;
    }
  }

  // Eliminar datos
  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing ${key}:`, error);
      throw error;
    }
  }

  // Limpiar todo el storage
  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
      throw error;
    }
  }

  // Obtener todas las claves
  async getAllKeys(): Promise<string[]> {
    try {
      return await AsyncStorage.getAllKeys();
    } catch (error) {
      console.error('Error getting all keys:', error);
      return [];
    }
  }

  // Obtener múltiples items
  async multiGet(keys: string[]): Promise<Record<string, any>> {
    try {
      const pairs = await AsyncStorage.multiGet(keys);
      const result: Record<string, any> = {};
      
      pairs.forEach(([key, value]) => {
        if (value) {
          try {
            result[key] = JSON.parse(value);
          } catch {
            result[key] = value;
          }
        }
      });
      
      return result;
    } catch (error) {
      console.error('Error in multiGet:', error);
      return {};
    }
  }

  // Guardar múltiples items
  async multiSet(keyValuePairs: Array<[string, any]>): Promise<void> {
    try {
      const pairs = keyValuePairs.map(([key, value]) => [
        key,
        JSON.stringify(value),
      ]);
      await AsyncStorage.multiSet(pairs);
    } catch (error) {
      console.error('Error in multiSet:', error);
      throw error;
    }
  }
}

export default new StorageService();


