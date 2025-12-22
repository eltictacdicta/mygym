import { useState, useCallback } from 'react';
import { Exercise } from '../types';
import { exerciseDbApi } from '../services/api';

export const useExerciseSearch = () => {
  const [results, setResults] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Buscar en la API (si query vacío, carga ejercicios iniciales)
  const search = useCallback(async (query: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const exercises = await exerciseDbApi.searchExercises(query);
      setResults(exercises);
    } catch (err: any) {
      setError(err.message || 'Error al buscar ejercicios');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Buscar por parte del cuerpo
  const searchByBodyPart = useCallback(async (bodyPart: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const exercises = await exerciseDbApi.getExercisesByBodyPart(bodyPart);
      setResults(exercises);
    } catch (err: any) {
      setError(err.message || 'Error al buscar ejercicios');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Buscar por equipamiento
  const searchByEquipment = useCallback(async (equipment: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      const exercises = await exerciseDbApi.getExercisesByEquipment(equipment);
      setResults(exercises);
    } catch (err: any) {
      setError(err.message || 'Error al buscar ejercicios');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Obtener ejercicio por ID
  const getExerciseById = useCallback(async (exerciseId: string): Promise<Exercise | null> => {
    try {
      setLoading(true);
      setError(null);
      const exercise = await exerciseDbApi.getExerciseById(exerciseId);
      return exercise;
    } catch (err: any) {
      setError(err.message || 'Error al obtener ejercicio');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Limpiar resultados
  const clearResults = useCallback(() => {
    setResults([]);
    setError(null);
  }, []);

  // Verificar si la API está configurada
  const isApiConfigured = useCallback(() => {
    return exerciseDbApi.isConfigured();
  }, []);

  // Forzar recarga desde GitHub (limpia caché)
  const forceRefresh = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      await exerciseDbApi.forceRefresh();
      setResults([]);
    } catch (err: any) {
      setError(err.message || 'Error al recargar ejercicios');
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    results,
    loading,
    error,
    search,
    searchByBodyPart,
    searchByEquipment,
    getExerciseById,
    clearResults,
    isApiConfigured,
    forceRefresh,
  };
};


