import React, { useState } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Searchbar, Button, Chip, ActivityIndicator, Text } from 'react-native-paper';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Exercise } from '../types';
import { useExerciseSearch, useExercises } from '../hooks';
import { ExerciseCard, EmptyState } from '../components';

type ExerciseSearchRouteProp = RouteProp<RootStackParamList, 'ExerciseSearch'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const ExerciseSearchScreen: React.FC = () => {
  const route = useRoute<ExerciseSearchRouteProp>();
  const navigation = useNavigation<NavigationProp>();
  const { results, loading, error, search, searchByBodyPart, searchByEquipment, isApiConfigured, forceRefresh } = useExerciseSearch();
  const { saveExercise, isExerciseSaved } = useExercises();
  const [searchQuery, setSearchQuery] = useState('');
  const [savedExercises, setSavedExercises] = useState<Set<string>>(new Set());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedBodyPart, setSelectedBodyPart] = useState<string | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<string | null>(null);

  // Filtros de partes del cuerpo con nombres en español
  const bodyParts = [
    { key: 'chest', label: 'Pecho' },
    { key: 'back', label: 'Espalda' },
    { key: 'legs', label: 'Piernas' },
    { key: 'shoulders', label: 'Hombros' },
    { key: 'arms', label: 'Brazos' },
    { key: 'abs', label: 'Abdomen' },
  ];

  // Filtros de equipamiento
  const equipmentTypes = [
    { key: 'body only', label: 'Sin equipo' },
    { key: 'dumbbell', label: 'Mancuernas' },
    { key: 'barbell', label: 'Barra' },
    { key: 'cable', label: 'Poleas' },
    { key: 'machine', label: 'Máquina' },
    { key: 'kettlebells', label: 'Kettlebell' },
    { key: 'bands', label: 'Bandas' },
    { key: 'exercise ball', label: 'Fitball' },
    { key: 'medicine ball', label: 'Balón medicinal' },
    { key: 'e-z curl bar', label: 'Barra Z' },
  ];

  // Cargar ejercicios iniciales al abrir la pantalla
  React.useEffect(() => {
    const loadInitialExercises = async () => {
      await searchByBodyPart('chest');
      setSelectedBodyPart('chest');
    };
    loadInitialExercises();
  }, []);

  // Función para refrescar caché
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await forceRefresh();
      Alert.alert('Éxito', 'Datos actualizados. Busca nuevamente para ver los cambios.');
    } catch (err) {
      Alert.alert('Error', 'No se pudo actualizar los datos');
    } finally {
      setIsRefreshing(false);
    }
  };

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
      setSelectedBodyPart(null);
      setSelectedEquipment(null);
    }
  };

  const handleFilterByBodyPart = (bodyPart: string) => {
    const newBodyPart = selectedBodyPart === bodyPart ? null : bodyPart;
    setSelectedBodyPart(newBodyPart);
    
    if (newBodyPart) {
      searchByBodyPart(newBodyPart);
    } else if (selectedEquipment) {
      searchByEquipment(selectedEquipment);
    } else {
      search(''); // Cargar todos
    }
  };

  const handleFilterByEquipment = (equipment: string) => {
    const newEquipment = selectedEquipment === equipment ? null : equipment;
    setSelectedEquipment(newEquipment);
    
    if (newEquipment) {
      searchByEquipment(newEquipment);
    } else if (selectedBodyPart) {
      searchByBodyPart(selectedBodyPart);
    } else {
      search(''); // Cargar todos
    }
  };

  const handleSaveExercise = async (exercise: Exercise) => {
    try {
      console.log('Guardando ejercicio:', exercise.exerciseId, exercise.name);
      await saveExercise(exercise);
      setSavedExercises(new Set(savedExercises).add(exercise.exerciseId));
      Alert.alert('Éxito', `"${exercise.name}" guardado en tu biblioteca`);
      // No navegar automáticamente, dejar que el usuario siga explorando
    } catch (err) {
      console.error('Error al guardar:', err);
      Alert.alert('Error', 'No se pudo guardar el ejercicio');
    }
  };

  // Ver detalle del ejercicio antes de guardar
  const handleViewExerciseDetail = (exercise: Exercise) => {
    navigation.navigate('ExercisePreview', { exercise });
  };

  const renderExerciseItem = ({ item }: { item: Exercise }) => {
    const isSaved = savedExercises.has(item.exerciseId);
    
    return (
      <View style={styles.exerciseItem}>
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
            level: item.level || 'intermediate',
            category: item.category || 'strength',
            images: item.images || [item.imageUrl],
            savedAt: new Date().toISOString(),
          }}
          onPress={() => handleViewExerciseDetail(item)}
        />
        <View style={styles.buttonRow}>
          <Button
            mode="outlined"
            onPress={() => handleViewExerciseDetail(item)}
            style={styles.viewButton}
            icon="eye"
            compact
          >
            Ver
          </Button>
          <Button
            mode={isSaved ? 'outlined' : 'contained'}
            onPress={() => handleSaveExercise(item)}
            disabled={isSaved}
            style={styles.saveButton}
            icon={isSaved ? 'check' : 'content-save'}
            compact
          >
            {isSaved ? 'Guardado' : 'Guardar'}
          </Button>
        </View>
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
        <View style={styles.filterHeader}>
          <Text variant="bodyMedium" style={styles.filtersTitle}>
            Filtros
          </Text>
          <Button
            mode="text"
            onPress={handleRefresh}
            loading={isRefreshing}
            icon="refresh"
            compact
          >
            Actualizar
          </Button>
        </View>
        
        <Text variant="bodySmall" style={styles.filterSubtitle}>
          Parte del cuerpo:
        </Text>
        <View style={styles.chipsRow}>
          {bodyParts.map((item) => (
            <Chip
              key={item.key}
              onPress={() => handleFilterByBodyPart(item.key)}
              style={styles.filterChip}
              selected={selectedBodyPart === item.key}
              showSelectedCheck={false}
              mode={selectedBodyPart === item.key ? 'flat' : 'outlined'}
            >
              {item.label}
            </Chip>
          ))}
        </View>
        
        <Text variant="bodySmall" style={styles.filterSubtitle}>
          Equipamiento:
        </Text>
        <View style={styles.chipsRow}>
          {equipmentTypes.map((item) => (
            <Chip
              key={item.key}
              onPress={() => handleFilterByEquipment(item.key)}
              style={styles.filterChip}
              selected={selectedEquipment === item.key}
              showSelectedCheck={false}
              mode={selectedEquipment === item.key ? 'flat' : 'outlined'}
              icon={selectedEquipment === item.key ? 'check' : undefined}
            >
              {item.label}
            </Chip>
          ))}
        </View>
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
          icon="dumbbell"
          title="Busca ejercicios"
          message="Usa la barra de búsqueda o los filtros para explorar más de 800 ejercicios disponibles"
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
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  filtersTitle: {
    fontWeight: '600',
  },
  filterSubtitle: {
    color: '#666',
    marginBottom: 6,
    marginTop: 8,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterChip: {
    marginRight: 8,
    marginBottom: 6,
    marginBottom: 8,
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
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    marginTop: 4,
    gap: 8,
  },
  viewButton: {
    flex: 1,
  },
  saveButton: {
    flex: 1,
  },
});

export default ExerciseSearchScreen;


