import { useState, useEffect, useCallback } from 'react';
import { LocalExercise, Exercise } from '../types';
import { exerciseStorage } from '../services/storage';
import { exerciseDbApi } from '../services/api';

export const useExercises = () => {
  const [exercises, setExercises] = useState<LocalExercise[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar ejercicios guardados
  const loadExercises = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const savedExercises = await exerciseStorage.getAllExercises();
      setExercises(savedExercises);
    } catch (err) {
      setError('Error al cargar ejercicios');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar al montar
  useEffect(() => {
    loadExercises();
  }, [loadExercises]);

  // Buscar ejercicios localmente
  const searchLocal = useCallback(async (query: string): Promise<LocalExercise[]> => {
    try {
      return await exerciseStorage.searchExercises(query);
    } catch (err) {
      console.error('Error searching exercises:', err);
      return [];
    }
  }, []);

  // Filtrar por parte del cuerpo
  const filterByBodyPart = useCallback(async (bodyPart: string): Promise<LocalExercise[]> => {
    try {
      return await exerciseStorage.filterByBodyPart(bodyPart);
    } catch (err) {
      console.error('Error filtering by body part:', err);
      return [];
    }
  }, []);

  // Filtrar por equipamiento
  const filterByEquipment = useCallback(async (equipment: string): Promise<LocalExercise[]> => {
    try {
      return await exerciseStorage.filterByEquipment(equipment);
    } catch (err) {
      console.error('Error filtering by equipment:', err);
      return [];
    }
  }, []);

  // Guardar ejercicio desde API
  const saveExercise = useCallback(async (exercise: Exercise): Promise<void> => {
    try {
      await exerciseStorage.saveExercise(exercise);
      await loadExercises(); // Recargar lista
    } catch (err) {
      setError('Error al guardar ejercicio');
      throw err;
    }
  }, [loadExercises]);

  // Eliminar ejercicio
  const deleteExercise = useCallback(async (exerciseId: string): Promise<void> => {
    try {
      await exerciseStorage.deleteExercise(exerciseId);
      await loadExercises(); // Recargar lista
    } catch (err) {
      setError('Error al eliminar ejercicio');
      throw err;
    }
  }, [loadExercises]);

  // Obtener ejercicio por ID
  const getExerciseById = useCallback(async (exerciseId: string): Promise<LocalExercise | null> => {
    try {
      return await exerciseStorage.getExerciseById(exerciseId);
    } catch (err) {
      console.error('Error getting exercise by ID:', err);
      return null;
    }
  }, []);

  // Verificar si está guardado
  const isExerciseSaved = useCallback(async (exerciseId: string): Promise<boolean> => {
    try {
      return await exerciseStorage.isExerciseSaved(exerciseId);
    } catch (err) {
      return false;
    }
  }, []);

  return {
    exercises,
    loading,
    error,
    loadExercises,
    searchLocal,
    filterByBodyPart,
    filterByEquipment,
    saveExercise,
    deleteExercise,
    getExerciseById,
    isExerciseSaved,
  };
};


