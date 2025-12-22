import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import MainTabNavigator from './MainTabNavigator';
import WorkoutDetailScreen from '../screens/WorkoutDetailScreen';
import ExerciseSearchScreen from '../screens/ExerciseSearchScreen';
import ExerciseDetailScreen from '../screens/ExerciseDetailScreen';
import ExerciseHistoryScreen from '../screens/ExerciseHistoryScreen';
import RoutineDetailScreen from '../screens/RoutineDetailScreen';
import ExercisePreviewScreen from '../screens/ExercisePreviewScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="MainTabs" component={MainTabNavigator} />
        <Stack.Screen
          name="WorkoutDetail"
          component={WorkoutDetailScreen}
          options={{
            headerShown: true,
            title: 'Entrenamiento',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="ExerciseSearch"
          component={ExerciseSearchScreen}
          options={{
            headerShown: true,
            title: 'Buscar Ejercicios',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="ExerciseDetail"
          component={ExerciseDetailScreen}
          options={{
            headerShown: true,
            title: 'Detalle del Ejercicio',
          }}
        />
        <Stack.Screen
          name="ExerciseHistory"
          component={ExerciseHistoryScreen}
          options={{
            headerShown: true,
            title: 'Historial',
          }}
        />
        <Stack.Screen
          name="RoutineDetail"
          component={RoutineDetailScreen}
          options={{
            headerShown: true,
            title: 'Rutina',
            presentation: 'modal',
          }}
        />
        <Stack.Screen
          name="ExercisePreview"
          component={ExercisePreviewScreen}
          options={{
            headerShown: true,
            title: 'Vista Previa',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;


