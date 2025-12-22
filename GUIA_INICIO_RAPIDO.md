# 🚀 Guía de Inicio Rápido - MyGym

## ⚡ Inicio rápido (2 pasos)

### 1. Instalar dependencias
```bash
npm install
```

### 2. Iniciar la aplicación
```bash
npm start
```

Luego presiona:
- `a` para Android
- `i` para iOS
- `w` para Web

**¡Eso es todo!** No necesitas configurar ninguna API key.

---

## 📱 Primer uso de la aplicación

### Paso 1: Explorar y agregar ejercicios

1. Ve a **Ejercicios** (segunda pestaña)
2. Toca **"Explorar ejercicios"**
3. Busca ejercicios como:
   - "bench press"
   - "squat"
   - "deadlift"
   - "pull up"
4. Toca **"Guardar"** en los que quieras usar

> 💡 Tenemos más de 800 ejercicios disponibles con imágenes, ¡todos gratuitos!

### Paso 2: Crear tu primera rutina (opcional)

1. Ve a **Rutinas** (tercera pestaña)
2. Toca **"Nueva rutina"**
3. Dale un nombre (ej: "Día de pecho")
4. Agrega ejercicios y configura sets/reps
5. Guarda

### Paso 3: Programar tu primer entrenamiento

**Opción A: Desde una rutina**
1. En **Rutinas**, toca el icono de calendario 📅
2. Se creará un entrenamiento con esos ejercicios
3. Ajusta pesos y repeticiones

**Opción B: Desde cero**
1. Ve a **Calendario** (primera pestaña)
2. Toca **"Nuevo"**
3. Agrega ejercicios uno por uno
4. Configura sets, reps y peso

### Paso 4: Registrar tu entrenamiento

1. Abre el entrenamiento del día
2. Para cada ejercicio:
   - Ingresa el peso (kg)
   - Ingresa las repeticiones
   - Marca el ✓ cuando completes la serie
3. Toca **"Guardar entrenamiento"**

### Paso 5: Ver tu progreso

1. Ve a **Ejercicios**
2. Toca cualquier ejercicio
3. Toca **"Ver historial de este ejercicio"**
4. ¡Verás tus récords y progreso! 📈

---

## 🎯 Características principales

### ✅ Calendario
- Vista mensual con entrenamientos marcados
- Vista de lista cronológica
- Agregar entrenamientos rápidamente

### ✅ Ejercicios
- Biblioteca local de ejercicios
- Búsqueda en 800+ ejercicios gratuitos
- Filtros por grupo muscular y equipamiento
- Nivel de dificultad (🟢 Principiante, 🟡 Intermedio, 🔴 Experto)

### ✅ Rutinas
- Crea rutinas reutilizables
- Duplica y modifica rutinas existentes
- Programa rutinas en el calendario

### ✅ Historial y Estadísticas
- Récords personales por ejercicio
- Gráficos de progreso
- Estadísticas generales de entrenamientos
- Ejercicios más frecuentes

### ✅ Recomendaciones inteligentes
- Al agregar un ejercicio, la app sugiere el último peso usado
- Progresión automática (sugiere 2.5% más de peso)

### ✅ Modo oscuro
- Se activa automáticamente según tu sistema

---

## 📊 Base de datos de ejercicios

La app usa **free-exercise-db**, un dataset de código abierto con:

| Característica | Descripción |
|----------------|-------------|
| 📦 Ejercicios | 800+ ejercicios |
| 🖼️ Imágenes | Incluidas para cada ejercicio |
| 🔓 Autenticación | No requerida |
| 📜 Licencia | CC0 (Dominio Público) |
| 💾 Caché | Local (24h) |
| 🌐 Offline | Funciona después de la primera carga |

---

## 🔧 Solución de problemas comunes

### La app no inicia
```bash
# Limpia caché y reinstala
rm -rf node_modules
npm install
npm start
```

### Los ejercicios no cargan
- Verifica tu conexión a internet (solo necesaria la primera vez)
- Los datos se cachean localmente después de la primera carga

### Los datos no se guardan
- Los datos se guardan automáticamente en AsyncStorage
- Si usas web, verifica que las cookies estén habilitadas

### Error al ejecutar en Android/iOS
```bash
# Android
npm run android

# iOS (solo macOS)
npm run ios
```

---

## 💡 Consejos y trucos

1. **Crea rutinas para tus días de entrenamiento** - Ahorra tiempo al programar entrenamientos

2. **Usa las recomendaciones** - La app sugiere el último peso usado automáticamente

3. **Revisa tu historial regularmente** - Mantente motivado viendo tu progreso

4. **Agrega notas** - Documenta cómo te sentiste o ajustes que hiciste

5. **Marca las series como completadas** - Solo las series completadas se registran en el historial

6. **Filtra por nivel** - Encuentra ejercicios apropiados para tu experiencia

---

¡Disfruta tu entrenamiento! 💪
