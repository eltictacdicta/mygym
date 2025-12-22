import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider, MD3DarkTheme, MD3LightTheme, ActivityIndicator } from 'react-native-paper';
import { useColorScheme, View } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';
import exerciseStorage from './src/services/storage/exerciseStorage';
import routineStorage from './src/services/storage/routineStorage';

export default function App() {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Inicializar ejercicios por defecto en la primera ejecución
        const exerciseResult = await exerciseStorage.initializeDefaultExercises();
        if (exerciseResult.initialized) {
          console.log(`App inicializada con ${exerciseResult.count} ejercicios por defecto`);
        }

        // Inicializar rutinas predefinidas
        const routineResult = await routineStorage.initializeDefaultRoutines();
        if (routineResult.initialized) {
          console.log(`Rutinas inicializadas: ${routineResult.count} rutinas predefinidas`);
        } else if (routineResult.count > 0) {
          console.log(`Se agregaron ${routineResult.count} rutinas faltantes`);
        }
      } catch (error) {
        console.error('Error inicializando la app:', error);
      } finally {
        setIsInitializing(false);
      }
    };

    initializeApp();
  }, []);

  // Tema personalizado
  const theme = isDarkMode
    ? {
        ...MD3DarkTheme,
        colors: {
          ...MD3DarkTheme.colors,
          primary: '#bb86fc',
          secondary: '#03dac6',
        },
      }
    : {
        ...MD3LightTheme,
        colors: {
          ...MD3LightTheme.colors,
          primary: '#6200ee',
          secondary: '#03dac6',
        },
      };

  // Mostrar indicador de carga mientras se inicializa
  if (isInitializing) {
    return (
      <PaperProvider theme={theme}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      </PaperProvider>
    );
  }

  return (
    <PaperProvider theme={theme}>
      <AppNavigator />
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
    </PaperProvider>
  );
}
