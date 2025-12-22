/**
 * Script para descargar ejercicios de free-exercise-db y traducirlos al español
 * usando OpenRouter con el modelo google/gemini-2.5-flash-lite
 * 
 * Uso:
 *   1. Configura tu API key de OpenRouter en la variable OPENROUTER_API_KEY
 *   2. Ejecuta: node scripts/translateExercises.js
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

// ============================================
// CONFIGURACIÓN
// ============================================
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || 'TU_API_KEY_AQUI';
const OPENROUTER_MODEL = 'google/gemini-2.5-flash-lite';

const FREE_EXERCISE_DB_URL = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
const OUTPUT_FILE = path.join(__dirname, '..', 'src', 'data', 'exercises-es.json');
const PROGRESS_FILE = path.join(__dirname, 'translation-progress.json');
const IMAGES_BASE_URL = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises';

// Límites para evitar rate limiting
const BATCH_SIZE = 10; // Ejercicios por lote
const DELAY_BETWEEN_BATCHES = 2000; // ms entre lotes
const MAX_RETRIES = 3;

// ============================================
// FUNCIONES DE UTILIDAD
// ============================================

function httpsGet(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

function httpsPost(url, data, headers) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      port: 443,
      path: urlObj.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = https.request(options, (res) => {
      let responseData = '';
      res.on('data', chunk => responseData += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(responseData));
        } catch (e) {
          resolve(responseData);
        }
      });
    });

    req.on('error', reject);
    req.write(JSON.stringify(data));
    req.end();
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function loadProgress() {
  try {
    if (fs.existsSync(PROGRESS_FILE)) {
      return JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf8'));
    }
  } catch (e) {
    console.log('No se encontró archivo de progreso, iniciando desde cero...');
  }
  return { translatedIds: [], exercises: [] };
}

function saveProgress(progress) {
  fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2));
}

// ============================================
// TRADUCCIÓN CON OPENROUTER
// ============================================

async function translateWithOpenRouter(exerciseBatch) {
  const prompt = `Traduce los siguientes ejercicios de gimnasio del inglés al español.
Para cada ejercicio, traduce:
- name: nombre del ejercicio
- instructions: array de instrucciones (mantén el mismo número de elementos)

Devuelve SOLO un JSON válido con el array de ejercicios traducidos.
No incluyas explicaciones, solo el JSON.

Ejercicios a traducir:
${JSON.stringify(exerciseBatch.map(e => ({
  id: e.id,
  name: e.name,
  instructions: e.instructions
})), null, 2)}

Responde con un JSON array con esta estructura:
[
  {
    "id": "exercise_id",
    "name": "Nombre en español",
    "instructions": ["Instrucción 1 en español", "Instrucción 2 en español"]
  }
]`;

  const response = await httpsPost('https://openrouter.ai/api/v1/chat/completions', {
    model: OPENROUTER_MODEL,
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.3,
    max_tokens: 4000
  }, {
    'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
    'HTTP-Referer': 'https://mygym.app',
    'X-Title': 'MyGym Exercise Translator'
  });

  if (response.error) {
    throw new Error(response.error.message || JSON.stringify(response.error));
  }

  const content = response.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('No se recibió respuesta del modelo');
  }

  // Extraer JSON de la respuesta
  let jsonStr = content;
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    jsonStr = jsonMatch[0];
  }

  try {
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error('Error parseando respuesta:', content.substring(0, 500));
    throw new Error('Respuesta no es JSON válido');
  }
}

// ============================================
// PROCESO PRINCIPAL
// ============================================

async function main() {
  console.log('🏋️ Descargador y Traductor de Ejercicios');
  console.log('=========================================\n');

  // Verificar API key
  if (OPENROUTER_API_KEY === 'TU_API_KEY_AQUI') {
    console.log('⚠️  Por favor, configura tu API key de OpenRouter:');
    console.log('   export OPENROUTER_API_KEY=tu_api_key');
    console.log('   o edita este archivo y reemplaza TU_API_KEY_AQUI\n');
    process.exit(1);
  }

  // Paso 1: Descargar ejercicios
  console.log('📥 Descargando ejercicios de free-exercise-db...');
  let exercises;
  try {
    const rawData = await httpsGet(FREE_EXERCISE_DB_URL);
    exercises = JSON.parse(rawData);
    console.log(`   ✅ Descargados ${exercises.length} ejercicios\n`);
  } catch (e) {
    console.error('❌ Error descargando ejercicios:', e.message);
    process.exit(1);
  }

  // Paso 2: Cargar progreso anterior
  let progress = loadProgress();
  console.log(`📊 Progreso anterior: ${progress.translatedIds.length}/${exercises.length} ejercicios traducidos\n`);

  // Filtrar ejercicios pendientes
  const pendingExercises = exercises.filter(e => !progress.translatedIds.includes(e.id));
  console.log(`📝 Ejercicios pendientes de traducir: ${pendingExercises.length}\n`);

  if (pendingExercises.length === 0) {
    console.log('✅ Todos los ejercicios ya están traducidos!\n');
  } else {
    // Paso 3: Traducir en lotes
    console.log(`🔄 Iniciando traducción en lotes de ${BATCH_SIZE}...\n`);

    for (let i = 0; i < pendingExercises.length; i += BATCH_SIZE) {
      const batch = pendingExercises.slice(i, i + BATCH_SIZE);
      const batchNum = Math.floor(i / BATCH_SIZE) + 1;
      const totalBatches = Math.ceil(pendingExercises.length / BATCH_SIZE);

      console.log(`   Lote ${batchNum}/${totalBatches} (${batch.length} ejercicios)...`);

      let retries = 0;
      let translations = null;

      while (retries < MAX_RETRIES && !translations) {
        try {
          translations = await translateWithOpenRouter(batch);
        } catch (e) {
          retries++;
          console.log(`      ⚠️ Error (intento ${retries}/${MAX_RETRIES}): ${e.message}`);
          if (retries < MAX_RETRIES) {
            await sleep(5000); // Esperar más en caso de error
          }
        }
      }

      if (translations) {
        // Combinar traducciones con datos originales
        for (const original of batch) {
          const translation = translations.find(t => t.id === original.id);
          
          // Construir URLs de imágenes
          const imageUrls = original.images.map(
            img => `${IMAGES_BASE_URL}/${img}`
          );

          const translatedExercise = {
            exerciseId: original.id,
            name: translation?.name || original.name,
            nameEn: original.name,
            imageUrl: imageUrls[0] || '',
            images: imageUrls,
            equipments: original.equipment ? [original.equipment] : ['Sin equipo'],
            bodyParts: original.primaryMuscles,
            targetMuscles: original.primaryMuscles,
            secondaryMuscles: original.secondaryMuscles || [],
            instructions: translation?.instructions || original.instructions,
            instructionsEn: original.instructions,
            level: original.level || 'intermediate',
            force: original.force,
            mechanic: original.mechanic,
            category: original.category || 'strength',
          };

          progress.exercises.push(translatedExercise);
          progress.translatedIds.push(original.id);
        }

        // Guardar progreso
        saveProgress(progress);
        console.log(`      ✅ Traducidos y guardados`);
      } else {
        console.log(`      ❌ No se pudo traducir el lote, continuando...`);
      }

      // Esperar entre lotes
      if (i + BATCH_SIZE < pendingExercises.length) {
        await sleep(DELAY_BETWEEN_BATCHES);
      }
    }
  }

  // Paso 4: Guardar archivo final
  console.log('\n💾 Guardando dataset final...');
  
  const finalDataset = {
    version: '1.0.0',
    lastUpdated: new Date().toISOString(),
    source: 'free-exercise-db',
    translator: 'OpenRouter/Gemini Flash',
    totalExercises: progress.exercises.length,
    exercises: progress.exercises
  };

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(finalDataset, null, 2));
  console.log(`   ✅ Guardado en: ${OUTPUT_FILE}`);
  console.log(`   📊 Total ejercicios: ${progress.exercises.length}\n`);

  console.log('🎉 ¡Proceso completado!\n');
  console.log('Siguiente paso: La app cargará automáticamente desde este archivo.\n');
}

// Ejecutar
main().catch(console.error);

