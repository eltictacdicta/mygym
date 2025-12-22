import storageService, { STORAGE_KEYS } from './storageService';
import { Exercise, LocalExercise, Routine, ExerciseHistory } from '../../types';
import localExerciseDb from '../api/localExerciseDb';
import { DEFAULT_EXERCISE_IDS } from '../../config/defaultExercises';

class ExerciseStorage {
  // Obtener todos los ejercicios guardados
  async getAllExercises(): Promise<LocalExercise[]> {
    const exercises = await storageService.getItem<LocalExercise[]>(
      STORAGE_KEYS.EXERCISES
    );
    return exercises || [];
  }

  // Obtener un ejercicio por ID
  async getExerciseById(exerciseId: string): Promise<LocalExercise | null> {
    const exercises = await this.getAllExercises();
    return exercises.find((ex) => ex.exerciseId === exerciseId) || null;
  }

  // Guardar un ejercicio
  async saveExercise(exercise: Exercise): Promise<void> {
    const exercises = await this.getAllExercises();
    
    // Verificar si ya existe
    const existingIndex = exercises.findIndex(
      (ex) => ex.exerciseId === exercise.exerciseId
    );

    const localExercise: LocalExercise = {
      exerciseId: exercise.exerciseId,
      name: exercise.name,
      imageUrl: exercise.imageUrl,
      equipments: exercise.equipments,
      bodyParts: exercise.bodyParts,
      targetMuscles: exercise.targetMuscles,
      secondaryMuscles: exercise.secondaryMuscles,
      instructions: exercise.instructions,
      level: exercise.level || 'intermediate',
      category: exercise.category || 'strength',
      images: exercise.images || [exercise.imageUrl],
      savedAt: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      // Actualizar existente
      exercises[existingIndex] = localExercise;
    } else {
      // Agregar nuevo
      exercises.push(localExercise);
    }

    await storageService.setItem(STORAGE_KEYS.EXERCISES, exercises);
  }

  // Guardar múltiples ejercicios
  async saveExercises(exerciseList: Exercise[]): Promise<void> {
    const exercises = await this.getAllExercises();
    const exerciseMap = new Map(
      exercises.map((ex) => [ex.exerciseId, ex])
    );

    exerciseList.forEach((exercise) => {
      const localExercise: LocalExercise = {
        exerciseId: exercise.exerciseId,
        name: exercise.name,
        imageUrl: exercise.imageUrl,
        equipments: exercise.equipments,
        bodyParts: exercise.bodyParts,
        targetMuscles: exercise.targetMuscles,
        secondaryMuscles: exercise.secondaryMuscles,
        instructions: exercise.instructions,
        level: exercise.level || 'intermediate',
        category: exercise.category || 'strength',
        images: exercise.images || [exercise.imageUrl],
        savedAt: new Date().toISOString(),
      };
      exerciseMap.set(exercise.exerciseId, localExercise);
    });

    const updatedExercises = Array.from(exerciseMap.values());
    await storageService.setItem(STORAGE_KEYS.EXERCISES, updatedExercises);
  }

  // Eliminar un ejercicio
  async deleteExercise(exerciseId: string): Promise<void> {
    const exercises = await this.getAllExercises();
    const filtered = exercises.filter((ex) => ex.exerciseId !== exerciseId);
    await storageService.setItem(STORAGE_KEYS.EXERCISES, filtered);
  }

  // Buscar ejercicios localmente
  async searchExercises(query: string): Promise<LocalExercise[]> {
    const exercises = await this.getAllExercises();
    const lowerQuery = query.toLowerCase();

    return exercises.filter(
      (ex) =>
        ex.name.toLowerCase().includes(lowerQuery) ||
        ex.bodyParts.some((bp) => bp.toLowerCase().includes(lowerQuery)) ||
        ex.targetMuscles.some((tm) => tm.toLowerCase().includes(lowerQuery))
    );
  }

  // Filtrar por parte del cuerpo
  async filterByBodyPart(bodyPart: string): Promise<LocalExercise[]> {
    const exercises = await this.getAllExercises();
    return exercises.filter((ex) =>
      ex.bodyParts.some((bp) => bp.toLowerCase() === bodyPart.toLowerCase())
    );
  }

  // Filtrar por equipamiento
  async filterByEquipment(equipment: string): Promise<LocalExercise[]> {
    const exercises = await this.getAllExercises();
    return exercises.filter((ex) =>
      ex.equipments.some((eq) => eq.toLowerCase() === equipment.toLowerCase())
    );
  }

  // Verificar si un ejercicio está guardado
  async isExerciseSaved(exerciseId: string): Promise<boolean> {
    const exercise = await this.getExerciseById(exerciseId);
    return exercise !== null;
  }

  // Obtener ejercicios más recientes
  async getRecentExercises(limit: number = 10): Promise<LocalExercise[]> {
    const exercises = await this.getAllExercises();
    return exercises
      .sort((a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime())
      .slice(0, limit);
  }

  // Verificar si un ejercicio está en alguna rutina
  async isExerciseInRoutine(exerciseId: string): Promise<{ inRoutine: boolean; routineNames: string[] }> {
    const routines = await storageService.getItem<Routine[]>(STORAGE_KEYS.ROUTINES) || [];
    const routinesWithExercise = routines.filter(routine => 
      routine.exercises.some(ex => ex.exerciseId === exerciseId)
    );
    
    return {
      inRoutine: routinesWithExercise.length > 0,
      routineNames: routinesWithExercise.map(r => r.name),
    };
  }

  // Verificar si un ejercicio tiene historial
  async hasExerciseHistory(exerciseId: string): Promise<boolean> {
    const history = await storageService.getItem<Record<string, ExerciseHistory>>(STORAGE_KEYS.HISTORY) || {};
    const exerciseHistory = history[exerciseId];
    return exerciseHistory !== undefined && exerciseHistory.records.length > 0;
  }

  // Verificar si se puede eliminar un ejercicio
  async canDeleteExercise(exerciseId: string): Promise<{
    canDelete: boolean;
    reason?: string;
    details?: {
      inRoutines: string[];
      hasHistory: boolean;
    };
  }> {
    const routineCheck = await this.isExerciseInRoutine(exerciseId);
    const hasHistory = await this.hasExerciseHistory(exerciseId);

    if (routineCheck.inRoutine) {
      return {
        canDelete: false,
        reason: `Este ejercicio está en ${routineCheck.routineNames.length} rutina(s): ${routineCheck.routineNames.join(', ')}`,
        details: {
          inRoutines: routineCheck.routineNames,
          hasHistory,
        },
      };
    }

    if (hasHistory) {
      return {
        canDelete: false,
        reason: 'Este ejercicio tiene historial de entrenamientos. Elimina el historial primero si deseas borrar el ejercicio.',
        details: {
          inRoutines: [],
          hasHistory: true,
        },
      };
    }

    return {
      canDelete: true,
      details: {
        inRoutines: [],
        hasHistory: false,
      },
    };
  }

  // Eliminar ejercicio con validación
  async deleteExerciseWithValidation(exerciseId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    const check = await this.canDeleteExercise(exerciseId);
    
    if (!check.canDelete) {
      return {
        success: false,
        message: check.reason || 'No se puede eliminar el ejercicio',
      };
    }

    await this.deleteExercise(exerciseId);
    return {
      success: true,
      message: 'Ejercicio eliminado correctamente',
    };
  }

  // Verificar si la app ya fue inicializada
  async isAppInitialized(): Promise<boolean> {
    const initialized = await storageService.getItem<boolean>(STORAGE_KEYS.APP_INITIALIZED);
    return initialized === true;
  }

  // Marcar la app como inicializada
  async setAppInitialized(): Promise<void> {
    await storageService.setItem(STORAGE_KEYS.APP_INITIALIZED, true);
  }

  // Inicializar ejercicios por defecto (solo la primera vez)
  async initializeDefaultExercises(): Promise<{ initialized: boolean; count: number }> {
    const alreadyInitialized = await this.isAppInitialized();
    
    if (alreadyInitialized) {
      console.log('App ya inicializada, verificando ejercicios faltantes...');
      // Verificar si faltan ejercicios por defecto y agregarlos
      const result = await this.syncDefaultExercises();
      return { initialized: false, count: result.added };
    }

    console.log('Primera ejecución, cargando ejercicios por defecto...');
    
    // Obtener los ejercicios del dataset local
    const defaultExercises = await localExerciseDb.getExercisesByIds(DEFAULT_EXERCISE_IDS);
    
    if (defaultExercises.length > 0) {
      await this.saveExercises(defaultExercises);
      console.log(`Se guardaron ${defaultExercises.length} ejercicios por defecto`);
    }

    // Marcar como inicializado
    await this.setAppInitialized();
    
    return { initialized: true, count: defaultExercises.length };
  }

  // Sincronizar ejercicios por defecto (agrega los que falten)
  async syncDefaultExercises(): Promise<{ added: number; missing: string[] }> {
    const savedExercises = await this.getAllExercises();
    const savedIds = new Set(savedExercises.map(ex => ex.exerciseId));
    
    // Encontrar ejercicios por defecto que no están guardados
    const missingIds = DEFAULT_EXERCISE_IDS.filter(id => !savedIds.has(id));
    
    if (missingIds.length === 0) {
      console.log('Todos los ejercicios por defecto ya están guardados');
      return { added: 0, missing: [] };
    }

    console.log(`Faltan ${missingIds.length} ejercicios por defecto, agregándolos...`);
    
    // Obtener los ejercicios faltantes del dataset local
    const missingExercises = await localExerciseDb.getExercisesByIds(missingIds);
    
    if (missingExercises.length > 0) {
      await this.saveExercises(missingExercises);
      console.log(`Se agregaron ${missingExercises.length} ejercicios faltantes`);
    }

    return { added: missingExercises.length, missing: missingIds };
  }
}

export default new ExerciseStorage();


