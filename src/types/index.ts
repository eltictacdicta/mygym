// Exportar todos los tipos desde un único punto
export * from './exercise';
export * from './workout';
export * from './routine';
export * from './history';

import { Exercise } from './exercise';

// Tipos de navegación
export type RootStackParamList = {
  MainTabs: undefined;
  WorkoutDetail: { workoutId?: string; date?: string; routineId?: string };
  ExerciseSearch: undefined;
  ExerciseDetail: { exerciseId: string };
  ExerciseHistory: { exerciseId: string };
  RoutineDetail: { routineId?: string };
  ExercisePreview: { exercise: Exercise };
};

export type MainTabsParamList = {
  Calendar: undefined;
  Exercises: undefined;
  Routines: undefined;
  Stats: undefined;
};

// Tipos de utilidad
export interface DateRange {
  start: string;
  end: string;
}

export interface CalendarMarking {
  marked?: boolean;
  dotColor?: string;
  selected?: boolean;
  selectedColor?: string;
}

export interface CalendarMarkings {
  [date: string]: CalendarMarking;
}


