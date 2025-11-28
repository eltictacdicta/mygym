import React, { useState } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { FAB, Searchbar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Routine } from '../types';
import { useRoutines } from '../hooks';
import { RoutineCard, EmptyState } from '../components';
import { format } from 'date-fns';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const RoutinesScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { routines, loading, deleteRoutine, duplicateRoutine, searchRoutines } = useRoutines();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredRoutines, setFilteredRoutines] = useState<Routine[]>(routines);

  React.useEffect(() => {
    setFilteredRoutines(routines);
  }, [routines]);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      const results = await searchRoutines(query);
      setFilteredRoutines(results);
    } else {
      setFilteredRoutines(routines);
    }
  };

  const handleCreateRoutine = () => {
    navigation.navigate('RoutineDetail', {});
  };

  const handleRoutinePress = (routineId: string) => {
    navigation.navigate('RoutineDetail', { routineId });
  };

  const handleDeleteRoutine = (routineId: string) => {
    Alert.alert(
      'Eliminar rutina',
      '¿Estás seguro de que quieres eliminar esta rutina?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteRoutine(routineId);
              Alert.alert('Éxito', 'Rutina eliminada');
            } catch (err) {
              Alert.alert('Error', 'No se pudo eliminar la rutina');
            }
          },
        },
      ]
    );
  };

  const handleDuplicateRoutine = async (routineId: string) => {
    try {
      await duplicateRoutine(routineId);
      Alert.alert('Éxito', 'Rutina duplicada');
    } catch (err) {
      Alert.alert('Error', 'No se pudo duplicar la rutina');
    }
  };

  const handleScheduleRoutine = (routineId: string) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    navigation.navigate('WorkoutDetail', { routineId, date: today });
  };

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Buscar rutinas..."
        onChangeText={handleSearch}
        value={searchQuery}
        style={styles.searchbar}
      />
      
      {filteredRoutines.length === 0 ? (
        <EmptyState
          icon="format-list-bulleted"
          title="Sin rutinas"
          message={
            routines.length === 0
              ? 'Aún no has creado ninguna rutina. Las rutinas te permiten agrupar ejercicios para reutilizarlos.'
              : 'No se encontraron rutinas con ese criterio'
          }
          actionLabel={routines.length === 0 ? 'Crear rutina' : undefined}
          onAction={routines.length === 0 ? handleCreateRoutine : undefined}
        />
      ) : (
        <FlatList
          data={filteredRoutines}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <RoutineCard
              routine={item}
              onPress={() => handleRoutinePress(item.id)}
              onDelete={() => handleDeleteRoutine(item.id)}
              onDuplicate={() => handleDuplicateRoutine(item.id)}
              onSchedule={() => handleScheduleRoutine(item.id)}
            />
          )}
          contentContainerStyle={styles.listContent}
        />
      )}
      
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={handleCreateRoutine}
        label="Nueva rutina"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchbar: {
    margin: 16,
  },
  listContent: {
    paddingBottom: 80,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
});

export default RoutinesScreen;


