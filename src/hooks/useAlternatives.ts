import { useCallback, useState } from 'react';
import { LocalExercise } from '../types';
import { 
  getAlternativesForExercise as getDefaultAlternativeIds, 
  getGroupInfo,
  getAlternativeGroup 
} from '../config/exerciseAlternatives';
import { customAlternativesStorage } from '../services/storage';
import { useExercises } from './useExercises';

export const useAlternatives = () => {
  const { getExerciseById } = useExercises();
  const [loading, setLoading] = useState(false);

  // Obtener IDs de ejercicios alternativos combinados (predefinidos + personalizados)
  const getAlternativeExerciseIds = useCallback(async (exerciseId: string): Promise<string[]> => {
    const defaultAlts = getDefaultAlternativeIds(exerciseId);
    const customAlts = await customAlternativesStorage.getAlternativesForExercise(exerciseId);
    
    // Combinar y eliminar duplicados
    const combined = new Set([...defaultAlts, ...customAlts]);
    return Array.from(combined);
  }, []);

  // Obtener solo las alternativas predefinidas
  const getDefaultAlternatives = useCallback((exerciseId: string): string[] => {
    return getDefaultAlternativeIds(exerciseId);
  }, []);

  // Obtener solo las alternativas personalizadas
  const getCustomAlternatives = useCallback(async (exerciseId: string): Promise<string[]> => {
    return await customAlternativesStorage.getAlternativesForExercise(exerciseId);
  }, []);

  // Obtener ejercicios alternativos completos (con información)
  const getAlternativeExercises = useCallback(async (
    exerciseId: string
  ): Promise<{ exercise: LocalExercise; isCustom: boolean }[]> => {
    const defaultAlts = getDefaultAlternativeIds(exerciseId);
    const customAlts = await customAlternativesStorage.getAlternativesForExercise(exerciseId);
    
    const alternatives: { exercise: LocalExercise; isCustom: boolean }[] = [];
    
    // Agregar alternativas predefinidas
    for (const altId of defaultAlts) {
      const exercise = await getExerciseById(altId);
      if (exercise) {
        alternatives.push({ exercise, isCustom: false });
      }
    }
    
    // Agregar alternativas personalizadas (que no estén ya en predefinidas)
    for (const altId of customAlts) {
      if (!defaultAlts.includes(altId)) {
        const exercise = await getExerciseById(altId);
        if (exercise) {
          alternatives.push({ exercise, isCustom: true });
        }
      }
    }
    
    return alternatives;
  }, [getExerciseById]);

  // Verificar si un ejercicio tiene alternativas
  const hasAlternatives = useCallback(async (exerciseId: string): Promise<boolean> => {
    const allAlts = await getAlternativeExerciseIds(exerciseId);
    return allAlts.length > 0;
  }, [getAlternativeExerciseIds]);

  // Obtener el número de alternativas (solo predefinidas para uso sincrónico)
  const getAlternativesCount = useCallback((exerciseId: string): number => {
    return getDefaultAlternativeIds(exerciseId).length;
  }, []);

  // Obtener el número total de alternativas (incluyendo personalizadas)
  const getTotalAlternativesCount = useCallback(async (exerciseId: string): Promise<number> => {
    const allAlts = await getAlternativeExerciseIds(exerciseId);
    return allAlts.length;
  }, [getAlternativeExerciseIds]);

  // Añadir una alternativa personalizada
  const addCustomAlternative = useCallback(async (exerciseId: string, alternativeId: string): Promise<void> => {
    setLoading(true);
    try {
      await customAlternativesStorage.addAlternative(exerciseId, alternativeId);
    } finally {
      setLoading(false);
    }
  }, []);

  // Eliminar una alternativa personalizada
  const removeCustomAlternative = useCallback(async (exerciseId: string, alternativeId: string): Promise<void> => {
    setLoading(true);
    try {
      await customAlternativesStorage.removeAlternative(exerciseId, alternativeId);
    } finally {
      setLoading(false);
    }
  }, []);

  // Verificar si una alternativa es personalizada
  const isCustomAlternative = useCallback(async (exerciseId: string, alternativeId: string): Promise<boolean> => {
    const customAlts = await customAlternativesStorage.getAlternativesForExercise(exerciseId);
    return customAlts.includes(alternativeId);
  }, []);

  // Obtener información del grupo de alternativas
  const getExerciseGroupInfo = useCallback((exerciseId: string): { groupName: string; targetMuscle: string } | null => {
    return getGroupInfo(exerciseId);
  }, []);

  // Obtener el ID del grupo de alternativas
  const getExerciseGroupId = useCallback((exerciseId: string): string | null => {
    const group = getAlternativeGroup(exerciseId);
    return group?.groupId || null;
  }, []);

  return {
    loading,
    getAlternativeExerciseIds,
    getDefaultAlternatives,
    getCustomAlternatives,
    getAlternativeExercises,
    hasAlternatives,
    getAlternativesCount,
    getTotalAlternativesCount,
    addCustomAlternative,
    removeCustomAlternative,
    isCustomAlternative,
    getExerciseGroupInfo,
    getExerciseGroupId,
  };
};
