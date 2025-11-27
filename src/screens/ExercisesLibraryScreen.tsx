import React, { useState } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Searchbar, FAB, Chip } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, LocalExercise } from '../types';
import { useExercises } from '../hooks';
import { ExerciseCard, EmptyState } from '../components';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const ExercisesLibraryScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { exercises, loading, searchLocal, filterByBodyPart } = useExercises();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredExercises, setFilteredExercises] = useState<LocalExercise[]>(exercises);
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);

  const bodyParts = ['CHEST', 'BACK', 'LEGS', 'SHOULDERS', 'ARMS', 'CORE'];

  React.useEffect(() => {
    setFilteredExercises(exercises);
  }, [exercises]);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      const results = await searchLocal(query);
      setFilteredExercises(results);
    } else {
      setFilteredExercises(exercises);
    }
  };

  const handleFilterByBodyPart = async (bodyPart: string) => {
    if (selectedFilter === bodyPart) {
      setSelectedFilter(null);
      setFilteredExercises(exercises);
    } else {
      setSelectedFilter(bodyPart);
      const results = await filterByBodyPart(bodyPart);
      setFilteredExercises(results);
    }
  };

  const handleAddFromApi = () => {
    navigation.navigate('ExerciseSearch', {
      onSelect: (exerciseId: string) => {
        navigation.goBack();
      },
    });
  };

  const handleExercisePress = (exerciseId: string) => {
    navigation.navigate('ExerciseDetail', { exerciseId });
  };

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Buscar ejercicios..."
        onChangeText={handleSearch}
        value={searchQuery}
        style={styles.searchbar}
      />
      
      <View style={styles.filtersContainer}>
        <FlatList
          horizontal
          data={bodyParts}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <Chip
              selected={selectedFilter === item}
              onPress={() => handleFilterByBodyPart(item)}
              style={styles.filterChip}
            >
              {item}
            </Chip>
          )}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
        />
      </View>
      
      {filteredExercises.length === 0 ? (
        <EmptyState
          icon="dumbbell"
          title="Sin ejercicios"
          message={
            exercises.length === 0
              ? 'Aún no has guardado ningún ejercicio. Busca en la API para agregar ejercicios.'
              : 'No se encontraron ejercicios con ese criterio'
          }
          actionLabel={exercises.length === 0 ? 'Buscar ejercicios' : undefined}
          onAction={exercises.length === 0 ? handleAddFromApi : undefined}
        />
      ) : (
        <FlatList
          data={filteredExercises}
          keyExtractor={(item) => item.exerciseId}
          renderItem={({ item }) => (
            <ExerciseCard
              exercise={item}
              onPress={() => handleExercisePress(item.exerciseId)}
            />
          )}
          contentContainerStyle={styles.listContent}
        />
      )}
      
      <FAB
        icon="cloud-search"
        style={styles.fab}
        onPress={handleAddFromApi}
        label="Buscar en API"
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
  filtersContainer: {
    marginBottom: 8,
  },
  filtersContent: {
    paddingHorizontal: 16,
  },
  filterChip: {
    marginRight: 8,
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

export default ExercisesLibraryScreen;

