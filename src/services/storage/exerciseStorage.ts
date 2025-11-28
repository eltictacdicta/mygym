import storageService, { STORAGE_KEYS } from './storageService';
import { Exercise, LocalExercise } from '../../types';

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
}

export default new ExerciseStorage();


