// Configuración para free-exercise-db (GitHub)
// Repositorio: https://github.com/yuhonas/free-exercise-db
// Licencia: CC0 (Dominio Público) - Sin restricciones de uso

export const FREE_EXERCISE_DB_CONFIG = {
  // URL base para acceder a los archivos raw de GitHub
  BASE_URL: 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main',
  
  // URL del archivo JSON con todos los ejercicios
  EXERCISES_JSON_URL: 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json',
  
  // Prefijo para las imágenes
  IMAGES_BASE_URL: 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises',
  
  // Tiempo de caché en milisegundos (24 horas)
  CACHE_DURATION_MS: 24 * 60 * 60 * 1000,
  
  // Número máximo de ejercicios a cargar en una sola vez
  BATCH_SIZE: 100,
};

// Mapeo de partes del cuerpo del dataset a español
export const BODY_PART_TRANSLATIONS: Record<string, string> = {
  'waist': 'Cintura',
  'upper legs': 'Piernas (superior)',
  'back': 'Espalda',
  'lower legs': 'Piernas (inferior)',
  'chest': 'Pecho',
  'upper arms': 'Brazos (superior)',
  'cardio': 'Cardio',
  'shoulders': 'Hombros',
  'lower arms': 'Brazos (inferior)',
  'neck': 'Cuello',
};

// Mapeo de equipamiento a español
export const EQUIPMENT_TRANSLATIONS: Record<string, string> = {
  'body weight': 'Peso corporal',
  'cable': 'Cable/Polea',
  'leverage machine': 'Máquina de palanca',
  'assisted': 'Asistido',
  'medicine ball': 'Balón medicinal',
  'stability ball': 'Pelota de estabilidad',
  'dumbbell': 'Mancuerna',
  'barbell': 'Barra',
  'kettlebell': 'Kettlebell/Pesa rusa',
  'olympic barbell': 'Barra olímpica',
  'resistance band': 'Banda elástica',
  'rope': 'Cuerda',
  'ez barbell': 'Barra Z',
  'sled machine': 'Máquina de trineo',
  'upper body ergometer': 'Ergómetro superior',
  'skierg machine': 'Máquina SkiErg',
  'hammer': 'Martillo',
  'tire': 'Neumático',
  'trap bar': 'Barra hexagonal',
  'roller': 'Rodillo',
  'weighted': 'Con peso',
  'bosu ball': 'Bosu',
  'wheel roller': 'Rueda abdominal',
  'band': 'Banda',
  'elliptical machine': 'Elíptica',
  'stationary bike': 'Bicicleta estática',
  'stepmill machine': 'Escaladora',
};

// Lista de categorías de partes del cuerpo
export const BODY_PARTS_LIST = [
  'back',
  'cardio',
  'chest',
  'lower arms',
  'lower legs',
  'neck',
  'shoulders',
  'upper arms',
  'upper legs',
  'waist',
];

// Lista de equipamiento disponible
export const EQUIPMENT_LIST = [
  'assisted',
  'band',
  'barbell',
  'body weight',
  'bosu ball',
  'cable',
  'dumbbell',
  'elliptical machine',
  'ez barbell',
  'hammer',
  'kettlebell',
  'leverage machine',
  'medicine ball',
  'olympic barbell',
  'resistance band',
  'roller',
  'rope',
  'skierg machine',
  'sled machine',
  'stability ball',
  'stationary bike',
  'stepmill machine',
  'tire',
  'trap bar',
  'upper body ergometer',
  'weighted',
  'wheel roller',
];




