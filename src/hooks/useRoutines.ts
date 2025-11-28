import { useState, useEffect, useCallback } from 'react';
import { Routine, RoutineInput } from '../types';
import { routineStorage } from '../services/storage';

export const useRoutines = () => {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar rutinas
  const loadRoutines = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const allRoutines = await routineStorage.getAllRoutines();
      setRoutines(allRoutines);
    } catch (err) {
      setError('Error al cargar rutinas');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar al montar
  useEffect(() => {
    loadRoutines();
  }, [loadRoutines]);

  // Obtener rutina por ID
  const getRoutineById = useCallback(async (routineId: string): Promise<Routine | null> => {
    try {
      return await routineStorage.getRoutineById(routineId);
    } catch (err) {
      console.error('Error getting routine by ID:', err);
      return null;
    }
  }, []);

  // Guardar rutina
  const saveRoutine = useCallback(async (
    routineInput: RoutineInput,
    routineId?: string
  ): Promise<Routine> => {
    try {
      setError(null);
      const savedRoutine = await routineStorage.saveRoutine(routineInput, routineId);
      await loadRoutines();
      return savedRoutine;
    } catch (err) {
      setError('Error al guardar rutina');
      throw err;
    }
  }, [loadRoutines]);

  // Eliminar rutina
  const deleteRoutine = useCallback(async (routineId: string): Promise<void> => {
    try {
      await routineStorage.deleteRoutine(routineId);
      await loadRoutines();
    } catch (err) {
      setError('Error al eliminar rutina');
      throw err;
    }
  }, [loadRoutines]);

  // Buscar rutinas
  const searchRoutines = useCallback(async (query: string): Promise<Routine[]> => {
    try {
      return await routineStorage.searchRoutines(query);
    } catch (err) {
      console.error('Error searching routines:', err);
      return [];
    }
  }, []);

  // Duplicar rutina
  const duplicateRoutine = useCallback(async (
    routineId: string,
    newName?: string
  ): Promise<Routine> => {
    try {
      const duplicated = await routineStorage.duplicateRoutine(routineId, newName);
      await loadRoutines();
      return duplicated;
    } catch (err) {
      setError('Error al duplicar rutina');
      throw err;
    }
  }, [loadRoutines]);

  return {
    routines,
    loading,
    error,
    loadRoutines,
    getRoutineById,
    saveRoutine,
    deleteRoutine,
    searchRoutines,
    duplicateRoutine,
  };
};


