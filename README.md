# MyGym - Aplicación de Gestión de Entrenamientos

MyGym es una aplicación móvil desarrollada con React Native y Expo que te permite programar y seguir tus entrenamientos en el gimnasio, registrar pesos y repeticiones, y ver tu progreso histórico.

## 🎯 Características principales

- **Calendario de entrenamientos**: Vista mensual y lista de entrenamientos programados
- **Biblioteca de ejercicios**: Guarda tus ejercicios favoritos localmente
- **Biblioteca de 800+ ejercicios**: Base de datos gratuita sin autenticación (free-exercise-db)
- **Rutinas personalizadas**: Crea rutinas predefinidas para reutilizar en tus entrenamientos
- **Historial de progreso**: Visualiza tu progreso en cada ejercicio con estadísticas detalladas
- **Recomendaciones inteligentes**: El sistema sugiere el último peso usado al agregar un ejercicio
- **Estadísticas generales**: Resumen de tus entrenamientos y ejercicios más frecuentes
- **Modo oscuro**: Soporte automático según las preferencias del sistema

## 🚀 Tecnologías utilizadas

- **React Native** con **Expo**
- **TypeScript** para type safety
- **React Native Paper** para UI/UX
- **React Navigation** para navegación
- **AsyncStorage** para persistencia local
- **free-exercise-db** para base de datos de ejercicios (sin API key)
- **date-fns** para manejo de fechas
- **react-native-calendars** para vista de calendario

## 📦 Instalación

1. Clona el repositorio:
```bash
git clone <tu-repositorio>
cd mygym
```

2. Instala las dependencias:
```bash
npm install
```

3. Inicia la aplicación:
```bash
npm start
```

## 📱 Ejecutar en dispositivo

### Android
```bash
npm run android
```

### iOS (requiere macOS)
```bash
npm run ios
```

### Web
```bash
npm run web
```

## 📲 Compilar APK/AAB para distribución

### Requisitos previos
1. Instalar EAS CLI globalmente:
```bash
npm install -g eas-cli
```

2. Iniciar sesión en Expo:
```bash
eas login
```

3. Configurar el proyecto (solo la primera vez):
```bash
eas build:configure
```

### Compilar APK para Android (pruebas)
Genera un APK que puedes instalar directamente en dispositivos Android:
```bash
npm run build:android
```
O directamente:
```bash
eas build -p android --profile preview
```

### Compilar AAB para Google Play Store (producción)
Genera un Android App Bundle para subir a la Play Store:
```bash
npm run build:production:android
```
O directamente:
```bash
eas build -p android --profile production
```

### Compilar para iOS
```bash
npm run build:ios
```

### Compilación local (sin servidores de Expo)
Si prefieres compilar en tu máquina local:
```bash
eas build -p android --profile preview --local
```
> Nota: Requiere tener instalado Android Studio y el SDK de Android.

### Descargar el APK
Una vez completada la compilación, EAS te proporcionará un enlace para descargar el APK/AAB.

## 🏗️ Estructura del proyecto

```
mygym/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   ├── ExerciseCard.tsx
│   │   ├── WorkoutCard.tsx
│   │   ├── RoutineCard.tsx
│   │   ├── ExerciseSetInput.tsx
│   │   ├── HistoryRecord.tsx
│   │   └── EmptyState.tsx
│   ├── hooks/               # Hooks personalizados
│   │   ├── useExercises.ts
│   │   ├── useExerciseSearch.ts
│   │   ├── useWorkouts.ts
│   │   ├── useRoutines.ts
│   │   ├── useExerciseHistory.ts
│   │   └── useLastRecord.ts
│   ├── navigation/          # Configuración de navegación
│   │   ├── AppNavigator.tsx
│   │   └── MainTabNavigator.tsx
│   ├── screens/             # Pantallas de la aplicación
│   │   ├── CalendarScreen.tsx
│   │   ├── ExercisesLibraryScreen.tsx
│   │   ├── ExerciseSearchScreen.tsx
│   │   ├── ExerciseDetailScreen.tsx
│   │   ├── WorkoutDetailScreen.tsx
│   │   ├── RoutinesScreen.tsx
│   │   ├── RoutineDetailScreen.tsx
│   │   ├── ExerciseHistoryScreen.tsx
│   │   └── StatsScreen.tsx
│   ├── services/            # Servicios de datos
│   │   ├── api/
│   │   │   ├── freeExerciseDbApi.ts  # API gratuita (GitHub)
│   │   │   └── exerciseDbApi.ts       # Legacy (RapidAPI)
│   │   └── storage/
│   │       ├── storageService.ts
│   │       ├── exerciseStorage.ts
│   │       ├── workoutStorage.ts
│   │       ├── routineStorage.ts
│   │       └── historyStorage.ts
│   └── types/               # Definiciones de tipos TypeScript
│       ├── exercise.ts
│       ├── workout.ts
│       ├── routine.ts
│       ├── history.ts
│       └── index.ts
├── App.tsx                  # Componente principal
├── package.json
└── README.md
```

## 📖 Guía de uso

### 1. Agregar ejercicios

1. Ve a la pestaña **Ejercicios**
2. Toca el botón **"Buscar en API"**
3. Busca ejercicios por nombre o filtra por parte del cuerpo
4. Toca **"Guardar"** en los ejercicios que quieras agregar a tu biblioteca

### 2. Crear una rutina

1. Ve a la pestaña **Rutinas**
2. Toca el botón **"Nueva rutina"**
3. Ingresa un nombre y descripción
4. Agrega ejercicios y configura sets/reps
5. Guarda la rutina

### 3. Programar un entrenamiento

**Opción A: Desde el calendario**
1. Ve a la pestaña **Calendario**
2. Toca el botón **"Nuevo"**
3. Selecciona la fecha
4. Agrega ejercicios manualmente

**Opción B: Desde una rutina**
1. Ve a la pestaña **Rutinas**
2. Toca el icono de calendario en una rutina
3. Se creará un entrenamiento con los ejercicios de la rutina

### 4. Registrar un entrenamiento

1. Abre un entrenamiento desde el calendario
2. Para cada ejercicio, ingresa el peso y repeticiones de cada serie
3. Marca las series como completadas
4. Agrega notas si lo deseas
5. Guarda el entrenamiento

### 5. Ver progreso

1. Ve a la pestaña **Ejercicios**
2. Toca un ejercicio
3. Toca **"Ver historial de este ejercicio"**
4. Visualiza tus récords personales y progreso histórico

## 🔧 Configuración avanzada

### Almacenamiento local

Los datos se guardan localmente usando AsyncStorage con las siguientes claves:
- `@mygym:exercises` - Ejercicios guardados
- `@mygym:workouts:YYYY-MM` - Entrenamientos por mes
- `@mygym:routines` - Rutinas personalizadas
- `@mygym:history` - Historial de ejercicios

### Base de datos de ejercicios

La aplicación utiliza **free-exercise-db**, una base de datos de código abierto con:
- **800+ ejercicios** con imágenes
- **Sin autenticación** requerida
- **Licencia CC0** (dominio público)
- **Datos cacheados** localmente para uso offline

Los datos se cargan automáticamente desde GitHub:
- Repositorio: https://github.com/yuhonas/free-exercise-db
- Las imágenes se cargan desde URLs públicas
- El caché se actualiza cada 24 horas

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:
1. Haz fork del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 🐛 Reportar problemas

Si encuentras algún bug o tienes sugerencias, por favor abre un issue en el repositorio.

## 📞 Contacto

Para preguntas o soporte, contacta a través del repositorio de GitHub.

---

Desarrollado con ❤️ usando React Native y Expo


