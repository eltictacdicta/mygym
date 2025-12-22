/**
 * Diccionario de traducciones para términos de ejercicios
 * Inglés -> Español
 */

// Músculos
export const muscleTranslations: Record<string, string> = {
  // Músculos principales
  'chest': 'Pecho',
  'back': 'Espalda',
  'shoulders': 'Hombros',
  'biceps': 'Bíceps',
  'triceps': 'Tríceps',
  'forearms': 'Antebrazos',
  'abdominals': 'Abdominales',
  'obliques': 'Oblicuos',
  'quadriceps': 'Cuádriceps',
  'hamstrings': 'Isquiotibiales',
  'glutes': 'Glúteos',
  'calves': 'Pantorrillas',
  'traps': 'Trapecios',
  'lats': 'Dorsales',
  'neck': 'Cuello',
  'adductors': 'Aductores',
  'abductors': 'Abductores',
  
  // Variaciones de espalda
  'middle back': 'Espalda Media',
  'lower back': 'Espalda Baja',
  'upper back': 'Espalda Alta',
};

// Equipamiento
export const equipmentTranslations: Record<string, string> = {
  'barbell': 'Barra',
  'dumbbell': 'Mancuerna',
  'cable': 'Polea/Cable',
  'machine': 'Máquina',
  'body only': 'Solo Cuerpo',
  'bodyweight': 'Peso Corporal',
  'kettlebells': 'Kettlebell',
  'kettlebell': 'Kettlebell',
  'bands': 'Bandas Elásticas',
  'band': 'Banda Elástica',
  'medicine ball': 'Balón Medicinal',
  'exercise ball': 'Pelota de Ejercicio',
  'foam roll': 'Rodillo de Espuma',
  'e-z curl bar': 'Barra Z',
  'ez curl bar': 'Barra Z',
  'other': 'Otro',
  'none': 'Sin Equipo',
  'pull-up bar': 'Barra de Dominadas',
  'bench': 'Banco',
  'incline bench': 'Banco Inclinado',
  'decline bench': 'Banco Declinado',
  'rope': 'Cuerda',
  'plate': 'Disco',
  'smith machine': 'Máquina Smith',
  'trap bar': 'Barra Hexagonal',
};

// Categorías
export const categoryTranslations: Record<string, string> = {
  'strength': 'Fuerza',
  'stretching': 'Estiramiento',
  'cardio': 'Cardio',
  'plyometrics': 'Pliometría',
  'powerlifting': 'Powerlifting',
  'olympic weightlifting': 'Halterofilia',
  'strongman': 'Strongman',
};

// Niveles
export const levelTranslations: Record<string, string> = {
  'beginner': 'Principiante',
  'intermediate': 'Intermedio',
  'expert': 'Experto',
  'advanced': 'Avanzado',
};

// Fuerzas
export const forceTranslations: Record<string, string> = {
  'push': 'Empuje',
  'pull': 'Tirón',
  'static': 'Estático',
};

// Mecánicas
export const mechanicTranslations: Record<string, string> = {
  'compound': 'Compuesto',
  'isolation': 'Aislamiento',
};

/**
 * Traduce un término del inglés al español
 * Si no encuentra traducción, capitaliza el término original
 */
export function translateTerm(term: string, dictionary: Record<string, string>): string {
  if (!term) return term;
  
  const lowerTerm = term.toLowerCase().trim();
  
  // Buscar traducción exacta
  if (dictionary[lowerTerm]) {
    return dictionary[lowerTerm];
  }
  
  // Capitalizar primera letra si no hay traducción
  return term.charAt(0).toUpperCase() + term.slice(1).toLowerCase();
}

/**
 * Traduce un array de términos
 */
export function translateTerms(terms: string[], dictionary: Record<string, string>): string[] {
  return terms.map(term => translateTerm(term, dictionary));
}

/**
 * Traduce músculo
 */
export function translateMuscle(muscle: string): string {
  return translateTerm(muscle, muscleTranslations);
}

/**
 * Traduce equipamiento
 */
export function translateEquipment(equipment: string): string {
  return translateTerm(equipment, equipmentTranslations);
}

/**
 * Traduce categoría
 */
export function translateCategory(category: string): string {
  return translateTerm(category, categoryTranslations);
}

/**
 * Traduce nivel
 */
export function translateLevel(level: string): string {
  return translateTerm(level, levelTranslations);
}


