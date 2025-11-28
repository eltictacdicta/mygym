import { useState, useCallback } from 'react';
import { ExerciseRecommendation } from '../types';
import { historyStorage } from '../services/storage';

export const useLastRecord = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Obtener última recomendación para un ejercicio
  const getRecommendation = useCallback(async (
    exerciseId: string
  ): Promise<ExerciseRecommendation | null> => {
    try {
      setLoading(true);
      setError(null);
      const recommendation = await historyStorage.getLastExerciseRecord(exerciseId);
      return recommendation;
    } catch (err) {
      setError('Error al obtener recomendación');
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Obtener recomendaciones para múltiples ejercicios
  const getRecommendations = useCallback(async (
    exerciseIds: string[]
  ): Promise<Record<string, ExerciseRecommendation | null>> => {
    try {
      setLoading(true);
      setError(null);
      
      const recommendations: Record<string, ExerciseRecommendation | null> = {};
      
      for (const id of exerciseIds) {
        const rec = await historyStorage.getLastExerciseRecord(id);
        recommendations[id] = rec;
      }
      
      return recommendations;
    } catch (err) {
      setError('Error al obtener recomendaciones');
      console.error(err);
      return {};
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    getRecommendation,
    getRecommendations,
  };
};


