import { useState, useEffect, useCallback } from 'react';
import { LocalExercise, Exercise } from '../types';
import { exerciseStorage } from '../services/storage';
import { exerciseDbApi } from '../services/api';
import {
  translateTerms,
  muscleTranslations,
  equipmentTranslations,
  categoryTranslations,
} from '../config/translations';

/**
 * Aplica traducciones a un ejercicio para la UI
 */
const translateExercise = (exercise: LocalExercise): LocalExercise => {
  return {
    ...exercise,
    equipments: translateTerms(exercise.equipments || [], equipmentTranslations),
    bodyParts: translateTerms(exercise.bodyParts || [], muscleTranslations),
    targetMuscles: translateTerms(exercise.targetMuscles || [], muscleTranslations),
    secondaryMuscles: translateTerms(exercise.secondaryMuscles || [], muscleTranslations),
    category: categoryTranslations[exercise.category?.toLowerCase()] || exercise.category || 'Fuerza',
  };
};

/**
 * Aplica traducciones a un array de ejercicios
 */
const translateExercises = (exercises: LocalExercise[]): LocalExercise[] => {
  return exercises.map(translateExercise);
};

export const useExercises = () => {
  const [exercises, setExercises] = useState<LocalExercise[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar ejercicios guardados (con traducciones aplicadas)
  const loadExercises = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const savedExercises = await exerciseStorage.getAllExercises();
      // Aplicar traducciones para la UI
      setExercises(translateExercises(savedExercises));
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

  // Buscar ejercicios localmente (con traducciones)
  const searchLocal = useCallback(async (query: string): Promise<LocalExercise[]> => {
    try {
      const results = await exerciseStorage.searchExercises(query);
      return translateExercises(results);
    } catch (err) {
      console.error('Error searching exercises:', err);
      return [];
    }
  }, []);

  // Filtrar por parte del cuerpo (con traducciones)
  const filterByBodyPart = useCallback(async (bodyPart: string): Promise<LocalExercise[]> => {
    try {
      const results = await exerciseStorage.filterByBodyPart(bodyPart);
      return translateExercises(results);
    } catch (err) {
      console.error('Error filtering by body part:', err);
      return [];
    }
  }, []);

  // Filtrar por equipamiento (con traducciones)
  const filterByEquipment = useCallback(async (equipment: string): Promise<LocalExercise[]> => {
    try {
      const results = await exerciseStorage.filterByEquipment(equipment);
      return translateExercises(results);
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

  // Obtener ejercicio por ID (con traducciones)
  const getExerciseById = useCallback(async (exerciseId: string): Promise<LocalExercise | null> => {
    try {
      const exercise = await exerciseStorage.getExerciseById(exerciseId);
      return exercise ? translateExercise(exercise) : null;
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

  // Verificar si se puede eliminar un ejercicio
  const canDeleteExercise = useCallback(async (exerciseId: string): Promise<{
    canDelete: boolean;
    reason?: string;
    details?: {
      inRoutines: string[];
      hasHistory: boolean;
    };
  }> => {
    try {
      return await exerciseStorage.canDeleteExercise(exerciseId);
    } catch (err) {
      console.error('Error checking if can delete:', err);
      return { canDelete: false, reason: 'Error al verificar' };
    }
  }, []);

  // Eliminar ejercicio con validación
  const deleteExerciseWithValidation = useCallback(async (exerciseId: string): Promise<{
    success: boolean;
    message: string;
  }> => {
    try {
      const result = await exerciseStorage.deleteExerciseWithValidation(exerciseId);
      if (result.success) {
        await loadExercises(); // Recargar lista
      }
      return result;
    } catch (err) {
      setError('Error al eliminar ejercicio');
      return { success: false, message: 'Error al eliminar ejercicio' };
    }
  }, [loadExercises]);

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
    canDeleteExercise,
    deleteExerciseWithValidation,
  };
};


