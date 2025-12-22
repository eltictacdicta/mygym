import React, { useState } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Searchbar, FAB, Chip, Menu, IconButton } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, LocalExercise } from '../types';
import { useExercises } from '../hooks';
import { ExerciseCard, EmptyState } from '../components';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const ExercisesLibraryScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { exercises, loading, searchLocal, filterByBodyPart, canDeleteExercise, deleteExerciseWithValidation, loadExercises } = useExercises();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredExercises, setFilteredExercises] = useState<LocalExercise[]>(exercises);
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);
  const [menuVisible, setMenuVisible] = useState<string | null>(null);

  // Filtros en español
  const bodyParts = [
    { key: 'chest', label: 'Pecho' },
    { key: 'back', label: 'Espalda' },
    { key: 'legs', label: 'Piernas' },
    { key: 'shoulders', label: 'Hombros' },
    { key: 'arms', label: 'Brazos' },
    { key: 'abs', label: 'Abdomen' },
  ];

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
    navigation.navigate('ExerciseSearch', {} as any);
  };

  const handleExercisePress = (exerciseId: string) => {
    navigation.navigate('ExerciseDetail', { exerciseId });
  };

  const handleDeleteExercise = async (exercise: LocalExercise) => {
    setMenuVisible(null);
    
    const check = await canDeleteExercise(exercise.exerciseId);
    
    if (!check.canDelete) {
      Alert.alert(
        'No se puede eliminar',
        check.reason || 'Este ejercicio no puede ser eliminado.',
        [{ text: 'Entendido' }]
      );
      return;
    }

    Alert.alert(
      'Eliminar ejercicio',
      `¿Estás seguro de que quieres eliminar "${exercise.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteExerciseWithValidation(exercise.exerciseId);
            if (result.success) {
              // Actualizar la lista filtrada
              setFilteredExercises(prev => prev.filter(e => e.exerciseId !== exercise.exerciseId));
              Alert.alert('Éxito', result.message);
            } else {
              Alert.alert('Error', result.message);
            }
          },
        },
      ]
    );
  };

  const renderExerciseItem = ({ item }: { item: LocalExercise }) => (
    <View style={styles.exerciseItemContainer}>
      <View style={styles.exerciseCardWrapper}>
        <ExerciseCard
          exercise={item}
          onPress={() => handleExercisePress(item.exerciseId)}
        />
      </View>
      <Menu
        visible={menuVisible === item.exerciseId}
        onDismiss={() => setMenuVisible(null)}
        anchor={
          <IconButton
            icon="dots-vertical"
            size={24}
            onPress={() => setMenuVisible(item.exerciseId)}
            style={styles.menuButton}
          />
        }
      >
        <Menu.Item
          onPress={() => {
            setMenuVisible(null);
            handleExercisePress(item.exerciseId);
          }}
          title="Ver detalle"
          leadingIcon="eye"
        />
        <Menu.Item
          onPress={() => handleDeleteExercise(item)}
          title="Eliminar"
          leadingIcon="delete"
          titleStyle={{ color: '#c62828' }}
        />
      </Menu>
    </View>
  );

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Buscar ejercicios..."
        onChangeText={handleSearch}
        value={searchQuery}
        style={styles.searchbar}
      />
      
      <View style={styles.filtersContainer}>
        {bodyParts.map((item) => (
          <Chip
            key={item.key}
            selected={selectedFilter === item.key}
            onPress={() => handleFilterByBodyPart(item.key)}
            style={styles.filterChip}
          >
            {item.label}
          </Chip>
        ))}
      </View>
      
      {filteredExercises.length === 0 ? (
        <EmptyState
          icon="dumbbell"
          title="Sin ejercicios"
          message={
            exercises.length === 0
              ? 'Aún no has guardado ningún ejercicio. Explora la biblioteca para agregar ejercicios.'
              : 'No se encontraron ejercicios con ese criterio'
          }
          actionLabel={exercises.length === 0 ? 'Explorar ejercicios' : undefined}
          onAction={exercises.length === 0 ? handleAddFromApi : undefined}
        />
      ) : (
        <FlatList
          data={filteredExercises}
          keyExtractor={(item) => item.exerciseId}
          renderItem={renderExerciseItem}
          contentContainerStyle={styles.listContent}
        />
      )}
      
      <FAB
        icon="magnify"
        style={styles.fab}
        onPress={handleAddFromApi}
        label="Explorar ejercicios"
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
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
  },
  filterChip: {
    marginRight: 8,
    marginBottom: 8,
  },
  listContent: {
    paddingBottom: 80,
  },
  exerciseItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exerciseCardWrapper: {
    flex: 1,
  },
  menuButton: {
    marginRight: 8,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
  },
});

export default ExercisesLibraryScreen;


