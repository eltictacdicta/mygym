// Configuración global de ejercicios alternativos
// Las alternativas son BIDIRECCIONALES: si A es alternativo de B, entonces B es alternativo de A
// Cada grupo representa ejercicios que trabajan el mismo músculo con diferente equipo

export interface ExerciseAlternativeGroup {
  groupId: string;
  groupName: string; // Nombre descriptivo del grupo
  targetMuscle: string; // Músculo principal trabajado
  exerciseIds: string[]; // Lista de IDs de ejercicios intercambiables
}

// Grupos de ejercicios alternativos
export const EXERCISE_ALTERNATIVE_GROUPS: ExerciseAlternativeGroup[] = [
  // ============================================================================
  // PECHO
  // ============================================================================
  {
    groupId: 'chest_press',
    groupName: 'Press de Pecho (horizontal)',
    targetMuscle: 'chest',
    exerciseIds: [
      'Machine_Bench_Press',           // Máquina
      'Barbell_Bench_Press_-_Medium_Grip', // Barra
      'Dumbbell_Bench_Press',          // Mancuernas
    ]
  },
  {
    groupId: 'chest_press_incline',
    groupName: 'Press de Pecho Inclinado',
    targetMuscle: 'chest',
    exerciseIds: [
      'Incline_Dumbbell_Press',        // Mancuernas inclinado
      'Barbell_Incline_Bench_Press_-_Medium_Grip', // Barra inclinado
    ]
  },
  {
    groupId: 'chest_fly',
    groupName: 'Aperturas de Pecho',
    targetMuscle: 'chest',
    exerciseIds: [
      'Butterfly',                     // Máquina pec deck
      'Cable_Crossover',               // Poleas
      'Dumbbell_Flyes',                // Mancuernas plano
      'Incline_Dumbbell_Flyes',        // Mancuernas inclinado
    ]
  },

  // ============================================================================
  // ESPALDA
  // ============================================================================
  {
    groupId: 'lat_pulldown',
    groupName: 'Jalón al Pecho',
    targetMuscle: 'lats',
    exerciseIds: [
      'Wide-Grip_Lat_Pulldown',        // Agarre ancho
      'V-Bar_Pulldown',                // Agarre neutro
      'Underhand_Cable_Pulldowns',     // Agarre supino
    ]
  },
  {
    groupId: 'row',
    groupName: 'Remo',
    targetMuscle: 'middle back',
    exerciseIds: [
      'Seated_Cable_Rows',             // Remo en polea
      'Leverage_High_Row',             // Máquina
      'One-Arm_Dumbbell_Row',          // Mancuerna
    ]
  },
  {
    groupId: 'pullover',
    groupName: 'Pull-over',
    targetMuscle: 'lats',
    exerciseIds: [
      'Straight-Arm_Pulldown',         // Polea
      'Dumbbell_Pullover',             // Mancuerna
    ]
  },

  // ============================================================================
  // HOMBROS
  // ============================================================================
  {
    groupId: 'shoulder_press',
    groupName: 'Press de Hombro',
    targetMuscle: 'shoulders',
    exerciseIds: [
      'Machine_Shoulder_Military_Press', // Máquina
      'Standing_Dumbbell_Press',       // Mancuernas de pie
    ]
  },
  {
    groupId: 'lateral_raise',
    groupName: 'Elevación Lateral',
    targetMuscle: 'shoulders',
    exerciseIds: [
      'Side_Lateral_Raise',            // Mancuernas
      'Front_Dumbbell_Raise',          // Frontal con mancuernas
    ]
  },
  {
    groupId: 'rear_delt',
    groupName: 'Deltoides Posterior',
    targetMuscle: 'shoulders',
    exerciseIds: [
      'Seated_Bent-Over_Rear_Delt_Raise', // Mancuernas
      'Face_Pull',                     // Polea
    ]
  },

  // ============================================================================
  // TRÍCEPS
  // ============================================================================
  {
    groupId: 'triceps_extension',
    groupName: 'Extensión de Tríceps',
    targetMuscle: 'triceps',
    exerciseIds: [
      'Triceps_Pushdown',              // Polea con barra
      'Triceps_Overhead_Extension_with_Rope', // Polea con cuerda overhead
      'Standing_Dumbbell_Triceps_Extension', // Mancuerna overhead
      'Tricep_Dumbbell_Kickback',      // Patada con mancuerna
    ]
  },
  {
    groupId: 'triceps_press',
    groupName: 'Press de Tríceps',
    targetMuscle: 'triceps',
    exerciseIds: [
      'Close-Grip_Dumbbell_Press',     // Press cerrado
      'Dip_Machine',                   // Fondos en máquina
      'Incline_Barbell_Triceps_Extension', // Press francés
    ]
  },

  // ============================================================================
  // BÍCEPS
  // ============================================================================
  {
    groupId: 'biceps_curl',
    groupName: 'Curl de Bíceps',
    targetMuscle: 'biceps',
    exerciseIds: [
      'Standing_Biceps_Cable_Curl',    // Polea
      'Dumbbell_Bicep_Curl',           // Mancuernas
      'Hammer_Curls',                  // Martillo
      'Concentration_Curls',           // Concentrado
    ]
  },

  // ============================================================================
  // CUÁDRICEPS
  // ============================================================================
  {
    groupId: 'squat',
    groupName: 'Sentadilla',
    targetMuscle: 'quadriceps',
    exerciseIds: [
      'Dumbbell_Squat',                // Mancuernas
      'Barbell_Full_Squat',            // Barra
    ]
  },
  {
    groupId: 'lunge',
    groupName: 'Zancada',
    targetMuscle: 'quadriceps',
    exerciseIds: [
      'Dumbbell_Lunges',               // Mancuernas
      'Barbell_Lunge',                 // Barra
      'Dumbbell_Step_Ups',             // Step ups
    ]
  },
  {
    groupId: 'leg_extension',
    groupName: 'Extensión de Cuádriceps',
    targetMuscle: 'quadriceps',
    exerciseIds: [
      'Leg_Extensions',                // Máquina
    ]
  },

  // ============================================================================
  // ISQUIOTIBIALES
  // ============================================================================
  {
    groupId: 'leg_curl',
    groupName: 'Curl Femoral',
    targetMuscle: 'hamstrings',
    exerciseIds: [
      'Lying_Leg_Curls',               // Tumbado
      'Seated_Leg_Curl',               // Sentado
      'Stiff-Legged_Dumbbell_Deadlift', // Peso muerto rumano
    ]
  },

  // ============================================================================
  // GLÚTEOS
  // ============================================================================
  {
    groupId: 'glute',
    groupName: 'Glúteos',
    targetMuscle: 'glutes',
    exerciseIds: [
      'Thigh_Abductor',                // Abducción
      'Butt_Lift_Bridge',              // Puente
      'Barbell_Hip_Thrust',            // Hip thrust
    ]
  },
];

// ============================================================================
// FUNCIONES DE UTILIDAD
// ============================================================================

/**
 * Obtiene el grupo de alternativas al que pertenece un ejercicio
 */
export function getAlternativeGroup(exerciseId: string): ExerciseAlternativeGroup | null {
  return EXERCISE_ALTERNATIVE_GROUPS.find(
    group => group.exerciseIds.includes(exerciseId)
  ) || null;
}

/**
 * Obtiene los ejercicios alternativos para un ejercicio dado
 * (todos los demás ejercicios del mismo grupo)
 */
export function getAlternativesForExercise(exerciseId: string): string[] {
  const group = getAlternativeGroup(exerciseId);
  if (!group) return [];
  
  return group.exerciseIds.filter(id => id !== exerciseId);
}

/**
 * Verifica si dos ejercicios son alternativos entre sí
 */
export function areExercisesAlternatives(exerciseId1: string, exerciseId2: string): boolean {
  const group = getAlternativeGroup(exerciseId1);
  if (!group) return false;
  
  return group.exerciseIds.includes(exerciseId2);
}

/**
 * Obtiene todos los ejercicios que tienen alternativas
 */
export function getAllExercisesWithAlternatives(): string[] {
  const exerciseIds = new Set<string>();
  
  for (const group of EXERCISE_ALTERNATIVE_GROUPS) {
    if (group.exerciseIds.length > 1) {
      group.exerciseIds.forEach(id => exerciseIds.add(id));
    }
  }
  
  return Array.from(exerciseIds);
}

/**
 * Obtiene información del grupo para mostrar al usuario
 */
export function getGroupInfo(exerciseId: string): { groupName: string; targetMuscle: string } | null {
  const group = getAlternativeGroup(exerciseId);
  if (!group) return null;
  
  return {
    groupName: group.groupName,
    targetMuscle: group.targetMuscle
  };
}


