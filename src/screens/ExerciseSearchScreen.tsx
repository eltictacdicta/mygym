import React, { useState } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Searchbar, Button, Chip, ActivityIndicator, Text } from 'react-native-paper';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList, Exercise } from '../types';
import { useExerciseSearch, useExercises } from '../hooks';
import { ExerciseCard, EmptyState } from '../components';

type ExerciseSearchRouteProp = RouteProp<RootStackParamList, 'ExerciseSearch'>;

const ExerciseSearchScreen: React.FC = () => {
  const route = useRoute<ExerciseSearchRouteProp>();
  const navigation = useNavigation();
  const { results, loading, error, search, searchByBodyPart, isApiConfigured } = useExerciseSearch();
  const { saveExercise, isExerciseSaved } = useExercises();
  const [searchQuery, setSearchQuery] = useState('');
  const [savedExercises, setSavedExercises] = useState<Set<string>>(new Set());

  const bodyParts = ['chest', 'back', 'legs', 'shoulders', 'arms', 'cardio'];

  React.useEffect(() => {
    if (!isApiConfigured()) {
      Alert.alert(
        'API no configurada',
        'Para usar esta función, necesitas configurar tu clave de RapidAPI en el archivo de configuración.',
        [{ text: 'OK' }]
      );
    }
  }, []);

  React.useEffect(() => {
    const checkSavedExercises = async () => {
      const saved = new Set<string>();
      for (const exercise of results) {
        if (await isExerciseSaved(exercise.exerciseId)) {
          saved.add(exercise.exerciseId);
        }
      }
      setSavedExercises(saved);
    };
    
    checkSavedExercises();
  }, [results]);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      search(searchQuery);
    }
  };

  const handleFilterByBodyPart = (bodyPart: string) => {
    searchByBodyPart(bodyPart);
  };

  const handleSaveExercise = async (exercise: Exercise) => {
    try {
      await saveExercise(exercise);
      setSavedExercises(new Set(savedExercises).add(exercise.exerciseId));
      Alert.alert('Éxito', 'Ejercicio guardado en tu biblioteca');
      
      if (route.params?.onSelect) {
        route.params.onSelect(exercise.exerciseId);
      }
    } catch (err) {
      Alert.alert('Error', 'No se pudo guardar el ejercicio');
    }
  };

  const renderExerciseItem = ({ item }: { item: Exercise }) => {
    const isSaved = savedExercises.has(item.exerciseId);
    
    return (
      <View style={styles.exerciseItem}>
        <View style={styles.exerciseInfo}>
          <ExerciseCard
            exercise={{
              exerciseId: item.exerciseId,
              name: item.name,
              imageUrl: item.imageUrl,
              equipments: item.equipments,
              bodyParts: item.bodyParts,
              targetMuscles: item.targetMuscles,
              secondaryMuscles: item.secondaryMuscles,
              instructions: item.instructions,
              savedAt: new Date().toISOString(),
            }}
          />
        </View>
        <Button
          mode={isSaved ? 'outlined' : 'contained'}
          onPress={() => handleSaveExercise(item)}
          disabled={isSaved}
          style={styles.saveButton}
          icon={isSaved ? 'check' : 'content-save'}
        >
          {isSaved ? 'Guardado' : 'Guardar'}
        </Button>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Buscar ejercicios..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          onSubmitEditing={handleSearch}
          style={styles.searchbar}
        />
        <Button
          mode="contained"
          onPress={handleSearch}
          loading={loading}
          disabled={!searchQuery.trim() || loading}
          style={styles.searchButton}
        >
          Buscar
        </Button>
      </View>
      
      <View style={styles.filtersContainer}>
        <Text variant="bodyMedium" style={styles.filtersTitle}>
          Filtrar por parte del cuerpo:
        </Text>
        <FlatList
          horizontal
          data={bodyParts}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <Chip
              onPress={() => handleFilterByBodyPart(item)}
              style={styles.filterChip}
            >
              {item}
            </Chip>
          )}
          showsHorizontalScrollIndicator={false}
        />
      </View>
      
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
          <Text style={styles.loadingText}>Buscando ejercicios...</Text>
        </View>
      ) : results.length === 0 ? (
        <EmptyState
          icon="cloud-search"
          title="Busca ejercicios"
          message="Usa la barra de búsqueda o los filtros para encontrar ejercicios en la base de datos de ExerciseDB"
        />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.exerciseId}
          renderItem={renderExerciseItem}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  searchbar: {
    flex: 1,
    marginRight: 8,
  },
  searchButton: {
    justifyContent: 'center',
  },
  filtersContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  filtersTitle: {
    marginBottom: 8,
    fontWeight: '600',
  },
  filterChip: {
    marginRight: 8,
  },
  errorContainer: {
    padding: 16,
    backgroundColor: '#ffebee',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 8,
  },
  errorText: {
    color: '#c62828',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
  },
  listContent: {
    paddingBottom: 16,
  },
  exerciseItem: {
    marginBottom: 8,
  },
  exerciseInfo: {
    flex: 1,
  },
  saveButton: {
    marginHorizontal: 16,
    marginTop: 8,
  },
});

export default ExerciseSearchScreen;

