import { useState, useEffect, useCallback } from 'react';
import { ExerciseHistory, ExerciseRecord } from '../types';
import { historyStorage } from '../services/storage';

export const useExerciseHistory = (exerciseId?: string) => {
  const [history, setHistory] = useState<ExerciseHistory | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar historial de un ejercicio
  const loadHistory = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      const exerciseHistory = await historyStorage.getExerciseHistory(id);
      setHistory(exerciseHistory);
    } catch (err) {
      setError('Error al cargar historial');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar al montar si se proporciona exerciseId
  useEffect(() => {
    if (exerciseId) {
      loadHistory(exerciseId);
    }
  }, [exerciseId, loadHistory]);

  // Obtener progreso del ejercicio
  const getProgress = useCallback(async (
    id: string,
    limit: number = 10
  ): Promise<ExerciseRecord[]> => {
    try {
      return await historyStorage.getExerciseProgress(id, limit);
    } catch (err) {
      console.error('Error getting exercise progress:', err);
      return [];
    }
  }, []);

  // Obtener ejercicios más frecuentes
  const getMostFrequent = useCallback(async (limit: number = 10) => {
    try {
      return await historyStorage.getMostFrequentExercises(limit);
    } catch (err) {
      console.error('Error getting most frequent exercises:', err);
      return [];
    }
  }, []);

  return {
    history,
    loading,
    error,
    loadHistory,
    getProgress,
    getMostFrequent,
  };
};


