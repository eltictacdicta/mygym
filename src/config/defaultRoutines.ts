// Rutinas predefinidas
// Cada rutina tiene 4 ejercicios del grupo muscular correspondiente
// Las alternativas se obtienen de exerciseAlternatives.ts (relaciones globales entre ejercicios)

import { RoutineExercise } from '../types';

// Interfaz para rutina predefinida (sin timestamps)
export interface DefaultRoutineConfig {
  id: string;
  name: string;
  description: string;
  color: string;
  targetMuscles: string[]; // Grupos musculares principales
  exercises: RoutineExercise[];
}

// ============================================================================
// RUTINA 1: PECHO Y TRÍCEPS
// ============================================================================
const chestTricepsRoutine: DefaultRoutineConfig = {
  id: 'default_chest_triceps',
  name: 'Pecho y Tríceps',
  description: 'Rutina enfocada en pecho y tríceps con ejercicios de empuje',
  color: '#E53935', // Rojo
  targetMuscles: ['chest', 'triceps'],
  exercises: [
    {
      exerciseId: 'Machine_Bench_Press',
      exerciseName: 'Press de Pecho en Máquina',
      sets: 4,
      reps: 10,
      restTime: 90,
      order: 0,
      notes: 'Ejercicio principal de pecho - controlar el movimiento',
    },
    {
      exerciseId: 'Incline_Dumbbell_Press',
      exerciseName: 'Press Inclinado con Mancuernas',
      sets: 4,
      reps: 10,
      restTime: 90,
      order: 1,
      notes: 'Enfatiza la parte superior del pecho',
    },
    {
      exerciseId: 'Cable_Crossover',
      exerciseName: 'Cruce de Poleas',
      sets: 3,
      reps: 12,
      restTime: 60,
      order: 2,
      notes: 'Aislamiento de pecho - tensión constante',
    },
    {
      exerciseId: 'Triceps_Pushdown',
      exerciseName: 'Extensión de Tríceps en Polea',
      sets: 3,
      reps: 12,
      restTime: 60,
      order: 3,
      notes: 'Aislamiento de tríceps',
    }
  ]
};

// ============================================================================
// RUTINA 2: ESPALDA Y BÍCEPS
// ============================================================================
const backBicepsRoutine: DefaultRoutineConfig = {
  id: 'default_back_biceps',
  name: 'Espalda y Bíceps',
  description: 'Rutina enfocada en espalda y bíceps con ejercicios de tirón',
  color: '#1E88E5', // Azul
  targetMuscles: ['lats', 'middle back', 'biceps'],
  exercises: [
    {
      exerciseId: 'Wide-Grip_Lat_Pulldown',
      exerciseName: 'Jalón al Pecho (Agarre Ancho)',
      sets: 4,
      reps: 10,
      restTime: 90,
      order: 0,
      notes: 'Ejercicio principal para dorsales',
    },
    {
      exerciseId: 'Seated_Cable_Rows',
      exerciseName: 'Remo Sentado con Cable',
      sets: 4,
      reps: 10,
      restTime: 90,
      order: 1,
      notes: 'Trabaja espalda media y baja',
    },
    {
      exerciseId: 'Straight-Arm_Pulldown',
      exerciseName: 'Pull-over con Polea',
      sets: 3,
      reps: 12,
      restTime: 60,
      order: 2,
      notes: 'Aislamiento de dorsales',
    },
    {
      exerciseId: 'Standing_Biceps_Cable_Curl',
      exerciseName: 'Curl de Bíceps con Polea Baja',
      sets: 3,
      reps: 12,
      restTime: 60,
      order: 3,
      notes: 'Aislamiento de bíceps con tensión constante',
    }
  ]
};

// ============================================================================
// RUTINA 3: PIERNAS Y GLÚTEOS
// ============================================================================
const legsGlutesRoutine: DefaultRoutineConfig = {
  id: 'default_legs_glutes',
  name: 'Piernas y Glúteos',
  description: 'Rutina completa de tren inferior',
  color: '#43A047', // Verde
  targetMuscles: ['quadriceps', 'hamstrings', 'glutes'],
  exercises: [
    {
      exerciseId: 'Leg_Extensions',
      exerciseName: 'Extensión de Cuádriceps',
      sets: 4,
      reps: 12,
      restTime: 60,
      order: 0,
      notes: 'Calentamiento y aislamiento de cuádriceps',
    },
    {
      exerciseId: 'Dumbbell_Lunges',
      exerciseName: 'Zancadas con Mancuernas',
      sets: 3,
      reps: 10,
      restTime: 90,
      order: 1,
      notes: 'Por pierna - trabaja cuádriceps y glúteos',
    },
    {
      exerciseId: 'Lying_Leg_Curls',
      exerciseName: 'Curl Femoral Tumbado',
      sets: 4,
      reps: 12,
      restTime: 60,
      order: 2,
      notes: 'Aislamiento de isquiotibiales',
    },
    {
      exerciseId: 'Thigh_Abductor',
      exerciseName: 'Abducción de Cadera',
      sets: 3,
      reps: 15,
      restTime: 45,
      order: 3,
      notes: 'Glúteo medio y menor',
    }
  ]
};

// ============================================================================
// EXPORTACIONES
// ============================================================================

// Lista de todas las rutinas predefinidas
export const DEFAULT_ROUTINES: DefaultRoutineConfig[] = [
  chestTricepsRoutine,
  backBicepsRoutine,
  legsGlutesRoutine
];

// IDs de rutinas predefinidas para identificarlas
export const DEFAULT_ROUTINE_IDS = DEFAULT_ROUTINES.map(r => r.id);

// Función helper para obtener una rutina predefinida por ID
export function getDefaultRoutineById(id: string): DefaultRoutineConfig | undefined {
  return DEFAULT_ROUTINES.find(r => r.id === id);
}

// Obtener todos los ejercicios de las rutinas predefinidas
export function getAllRoutineExerciseIds(): string[] {
  const exerciseIds = new Set<string>();
  
  for (const routine of DEFAULT_ROUTINES) {
    for (const exercise of routine.exercises) {
      exerciseIds.add(exercise.exerciseId);
    }
  }
  
  return Array.from(exerciseIds);
}
