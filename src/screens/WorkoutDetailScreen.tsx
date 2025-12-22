import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Image, TouchableOpacity, Dimensions } from 'react-native';
import { TextInput, Button, Text, Portal, Modal, List, Chip, IconButton, Card, Divider, ActivityIndicator, Searchbar } from 'react-native-paper';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList, WorkoutExercise, ExerciseSet, Routine, LocalExercise } from '../types';
import { useWorkouts, useRoutines, useExercises, useAlternatives } from '../hooks';
import { ExerciseSetInput } from '../components';
import { format } from 'date-fns';
import { routinePreferencesStorage } from '../services/storage';
import { getAlternativesForExercise as getDefaultAlternatives } from '../config/exerciseAlternatives';

const { width: screenWidth } = Dimensions.get('window');
type WorkoutDetailRouteProp = RouteProp<RootStackParamList, 'WorkoutDetail'>;

const WorkoutDetailScreen: React.FC = () => {
  const route = useRoute<WorkoutDetailRouteProp>();
  const navigation = useNavigation();
  const { saveWorkout, getWorkoutById } = useWorkouts();
  const { getRoutineById } = useRoutines();
  const { exercises, getExerciseById } = useExercises();
  const { 
    getAlternativeExercises: getAlts, 
    addCustomAlternative, 
    removeCustomAlternative,
    getDefaultAlternatives: getDefaultAltIds,
  } = useAlternatives();
  
  const [date, setDate] = useState(route.params.date || format(new Date(), 'yyyy-MM-dd'));
  const [workoutExercises, setWorkoutExercises] = useState<WorkoutExercise[]>([]);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [currentRoutine, setCurrentRoutine] = useState<Routine | null>(null);
  const [showAlternativesModal, setShowAlternativesModal] = useState(false);
  const [selectedExerciseIndex, setSelectedExerciseIndex] = useState<number | null>(null);
  
  // Estado para el modal de información del ejercicio
  const [showExerciseInfoModal, setShowExerciseInfoModal] = useState(false);
  const [exerciseInfo, setExerciseInfo] = useState<LocalExercise | null>(null);
  const [loadingExerciseInfo, setLoadingExerciseInfo] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const loadWorkout = async () => {
      if (route.params.workoutId) {
        // Cargar entrenamiento existente
        const workout = await getWorkoutById(route.params.workoutId);
        if (workout) {
          setDate(workout.date);
          setWorkoutExercises(workout.exercises);
          setNotes(workout.notes || '');
          // Cargar la rutina asociada para tener acceso a los alternativos
          if (workout.routineId) {
            const routine = await getRoutineById(workout.routineId);
            setCurrentRoutine(routine);
          }
          
          // Corregir estado de completado si no coincide con los sets
          const allSetsCompleted = workout.exercises.every(exercise => 
            exercise.sets.every(set => set.completed)
          );
          if (workout.completed !== allSetsCompleted) {
            // El estado guardado no coincide con la realidad, corregirlo
            await saveWorkout(
              {
                date: workout.date,
                routineId: workout.routineId,
                routineName: workout.routineName,
                exercises: workout.exercises,
                duration: workout.duration,
                notes: workout.notes,
                completed: allSetsCompleted,
              },
              workout.id
            );
          }
        }
      } else if (route.params.routineId) {
        // Cargar desde rutina con preferencias guardadas
        const routine = await getRoutineById(route.params.routineId);
        if (routine) {
          setCurrentRoutine(routine);
          
          const exercises = await Promise.all(
            routine.exercises.map(async (ex) => {
              // Obtener preferencias guardadas para este ejercicio
              const pref = await routinePreferencesStorage.getExercisePreferenceOrDefault(
                routine.id,
                ex.exerciseId,
                ex.sets,
                ex.reps
              );
              
              const sets: ExerciseSet[] = Array.from({ length: pref.sets }, (_, i) => ({
                setNumber: i + 1,
                reps: pref.reps,
                weight: pref.weight,
                completed: false,
              }));
              
              return {
                id: `${ex.exerciseId}_${Date.now()}_${Math.random()}`,
                exerciseId: ex.exerciseId,
                exerciseName: ex.exerciseName,
                sets,
                notes: ex.notes,
                order: ex.order,
              };
            })
          );
          setWorkoutExercises(exercises);
        }
      }
    };
    
    loadWorkout();
  }, [route.params]);

  // Estado para alternativas cargadas
  const [alternativeExercises, setAlternativeExercises] = useState<{ exercise: LocalExercise; isCustom: boolean }[]>([]);
  const [loadingAlternatives, setLoadingAlternatives] = useState(false);
  
  // Estado para agregar alternativa personalizada
  const [showAddAlternativeModal, setShowAddAlternativeModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredExercises, setFilteredExercises] = useState<LocalExercise[]>([]);

  // Verificar si el ejercicio tiene alternativas (usa solo las predefinidas para el conteo rápido)
  const hasExerciseAlternatives = (exerciseId: string): boolean => {
    return getDefaultAlternatives(exerciseId).length > 0;
  };

  // Mostrar modal de alternativas
  const handleShowAlternatives = async (exerciseIndex: number) => {
    setSelectedExerciseIndex(exerciseIndex);
    setLoadingAlternatives(true);
    setShowAlternativesModal(true);
    
    const exercise = workoutExercises[exerciseIndex];
    
    // Cargar alternativas (predefinidas + personalizadas)
    const alternatives = await getAlts(exercise.exerciseId);
    
    setAlternativeExercises(alternatives);
    setLoadingAlternatives(false);
  };

  // Recargar alternativas
  const reloadAlternatives = async () => {
    if (selectedExerciseIndex === null) return;
    const exercise = workoutExercises[selectedExerciseIndex];
    setLoadingAlternatives(true);
    const alternatives = await getAlts(exercise.exerciseId);
    setAlternativeExercises(alternatives);
    setLoadingAlternatives(false);
  };

  // Cambiar ejercicio por alternativo
  const handleSwapExercise = (newExercise: LocalExercise) => {
    if (selectedExerciseIndex === null) return;
    
    const updated = [...workoutExercises];
    const currentExercise = updated[selectedExerciseIndex];
    
    // Mantener las series actuales y el order, pero cambiar el ejercicio
    updated[selectedExerciseIndex] = {
      ...currentExercise,
      id: `${newExercise.exerciseId}_${Date.now()}`,
      exerciseId: newExercise.exerciseId,
      exerciseName: newExercise.name,
    };
    
    setWorkoutExercises(updated);
    setShowAlternativesModal(false);
    setSelectedExerciseIndex(null);
    setAlternativeExercises([]);
  };

  // Abrir modal para agregar alternativa personalizada
  const handleOpenAddAlternativeModal = () => {
    setSearchQuery('');
    setFilteredExercises([]);
    setShowAddAlternativeModal(true);
  };

  // Buscar ejercicios para agregar como alternativa
  const handleSearchExercises = (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setFilteredExercises([]);
      return;
    }
    
    if (selectedExerciseIndex === null) return;
    const currentExercise = workoutExercises[selectedExerciseIndex];
    
    // Filtrar ejercicios que no sean el actual ni estén ya como alternativas
    const existingAltIds = alternativeExercises.map(a => a.exercise.exerciseId);
    const filtered = exercises.filter(ex => 
      ex.exerciseId !== currentExercise.exerciseId &&
      !existingAltIds.includes(ex.exerciseId) &&
      ex.name.toLowerCase().includes(query.toLowerCase())
    );
    
    setFilteredExercises(filtered.slice(0, 10));
  };

  // Agregar alternativa personalizada
  const handleAddCustomAlternative = async (alternativeExercise: LocalExercise) => {
    if (selectedExerciseIndex === null) return;
    const currentExercise = workoutExercises[selectedExerciseIndex];
    
    try {
      await addCustomAlternative(currentExercise.exerciseId, alternativeExercise.exerciseId);
      setShowAddAlternativeModal(false);
      setSearchQuery('');
      setFilteredExercises([]);
      
      // Recargar alternativas
      await reloadAlternatives();
      
      Alert.alert('Éxito', `${alternativeExercise.name} agregado como alternativa`);
    } catch (error) {
      Alert.alert('Error', 'No se pudo agregar la alternativa');
    }
  };

  // Eliminar alternativa personalizada
  const handleRemoveCustomAlternative = async (alternativeId: string) => {
    if (selectedExerciseIndex === null) return;
    const currentExercise = workoutExercises[selectedExerciseIndex];
    
    Alert.alert(
      'Eliminar alternativa',
      '¿Estás seguro de que quieres eliminar esta alternativa personalizada?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeCustomAlternative(currentExercise.exerciseId, alternativeId);
              await reloadAlternatives();
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar la alternativa');
            }
          },
        },
      ]
    );
  };

  // Ver info de un alternativo desde el modal de alternativas
  const handleViewAlternativeInfo = (exercise: LocalExercise, fromAddModal?: boolean) => {
    if (fromAddModal) {
      setShowAddAlternativeModal(false);
    } else {
      setShowAlternativesModal(false);
    }
    setExerciseInfo(exercise);
    setCurrentImageIndex(0);
    setShowExerciseInfoModal(true);
  };

  // Mostrar información del ejercicio
  const handleShowExerciseInfo = async (exerciseId: string) => {
    setLoadingExerciseInfo(true);
    setShowExerciseInfoModal(true);
    setCurrentImageIndex(0);
    
    const exercise = await getExerciseById(exerciseId);
    setExerciseInfo(exercise);
    setLoadingExerciseInfo(false);
  };

  // Navegar entre imágenes
  const handlePrevImage = () => {
    const images = exerciseInfo?.images || [];
    setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  };

  const handleNextImage = () => {
    const images = exerciseInfo?.images || [];
    setCurrentImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
  };

  // Obtener etiqueta de nivel
  const getLevelLabel = (level?: string) => {
    switch (level) {
      case 'beginner': return '🟢 Principiante';
      case 'intermediate': return '🟡 Intermedio';
      case 'expert': return '🔴 Experto';
      default: return null;
    }
  };

  const handleAddSet = (exerciseIndex: number) => {
    const updated = [...workoutExercises];
    const exercise = updated[exerciseIndex];
    const lastSet = exercise.sets[exercise.sets.length - 1];
    
    exercise.sets.push({
      setNumber: exercise.sets.length + 1,
      reps: lastSet.reps,
      weight: lastSet.weight,
      completed: false,
    });
    
    setWorkoutExercises(updated);
  };

  const handleUpdateSet = (exerciseIndex: number, setIndex: number, updatedSet: ExerciseSet) => {
    const updated = [...workoutExercises];
    updated[exerciseIndex].sets[setIndex] = updatedSet;
    setWorkoutExercises(updated);
  };

  const handleRemoveSet = (exerciseIndex: number, setIndex: number) => {
    const updated = [...workoutExercises];
    updated[exerciseIndex].sets.splice(setIndex, 1);
    // Renumerar sets
    updated[exerciseIndex].sets.forEach((set, i) => {
      set.setNumber = i + 1;
    });
    setWorkoutExercises(updated);
  };

  const handleRemoveExercise = (exerciseIndex: number) => {
    Alert.alert(
      'Eliminar ejercicio',
      '¿Estás seguro de que quieres eliminar este ejercicio?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            const updated = workoutExercises.filter((_, i) => i !== exerciseIndex);
            setWorkoutExercises(updated);
          },
        },
      ]
    );
  };

  const handleSave = async () => {
    if (workoutExercises.length === 0) {
      Alert.alert('Error', 'Debes agregar al menos un ejercicio');
      return;
    }

    if (!currentRoutine) {
      Alert.alert('Error', 'No hay rutina asociada');
      return;
    }

    try {
      setSaving(true);
      
      // Verificar si todos los sets están completados
      const allSetsCompleted = workoutExercises.every(exercise => 
        exercise.sets.every(set => set.completed)
      );
      
      // Guardar el entrenamiento
      await saveWorkout(
        {
          date,
          routineId: currentRoutine.id,
          routineName: currentRoutine.name,
          exercises: workoutExercises,
          notes,
          completed: allSetsCompleted,
        },
        route.params.workoutId
      );

      // Actualizar preferencias de la rutina con los valores usados
      await routinePreferencesStorage.updateFromWorkout(
        currentRoutine.id,
        workoutExercises
      );

      Alert.alert('Éxito', 'Entrenamiento guardado');
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', 'No se pudo guardar el entrenamiento');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };


  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Información de la rutina */}
        {currentRoutine && (
          <Card style={styles.routineCard}>
            <Card.Content style={styles.routineCardContent}>
              <View style={[styles.routineColorBar, { backgroundColor: currentRoutine.color || '#6200ee' }]} />
              <View style={styles.routineInfo}>
                <Text variant="titleMedium" style={styles.routineName}>
                  {currentRoutine.name}
                </Text>
                <Text variant="bodySmall" style={styles.routineDate}>
                  {date}
                </Text>
              </View>
            </Card.Content>
          </Card>
        )}
        
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Ejercicios
        </Text>
        
        {workoutExercises.map((exercise, exerciseIndex) => {
          const hasAlternatives = hasExerciseAlternatives(exercise.exerciseId);
          const alternativesCount = getDefaultAlternatives(exercise.exerciseId).length;
          
          return (
            <View key={exercise.id} style={styles.exerciseContainer}>
              <View style={styles.exerciseHeader}>
                <View style={styles.exerciseNameContainer}>
                  <Text variant="titleSmall" style={styles.exerciseName}>
                    {exercise.exerciseName}
                  </Text>
                  <View style={styles.exerciseActions}>
                    <IconButton
                      icon="information-outline"
                      iconColor="#6200ee"
                      size={20}
                      onPress={() => handleShowExerciseInfo(exercise.exerciseId)}
                      style={styles.infoButton}
                    />
                    {hasAlternatives && (
                      <Chip 
                        mode="outlined" 
                        compact 
                        onPress={() => handleShowAlternatives(exerciseIndex)}
                        icon="swap-horizontal"
                        style={styles.alternativeChip}
                        textStyle={styles.alternativeChipText}
                      >
                        {alternativesCount} alt
                      </Chip>
                    )}
                  </View>
                </View>
                <IconButton
                  icon="delete"
                  iconColor="#f44336"
                  size={20}
                  onPress={() => handleRemoveExercise(exerciseIndex)}
                />
              </View>
              
              {exercise.sets.map((set, setIndex) => (
                <ExerciseSetInput
                  key={setIndex}
                  set={set}
                  onChange={(updatedSet) => handleUpdateSet(exerciseIndex, setIndex, updatedSet)}
                  onRemove={exercise.sets.length > 1 ? () => handleRemoveSet(exerciseIndex, setIndex) : undefined}
                />
              ))}
              
              <Button
                mode="outlined"
                onPress={() => handleAddSet(exerciseIndex)}
                style={styles.addSetButton}
                icon="plus"
                compact
              >
                Agregar serie
              </Button>
            </View>
          );
        })}
        
        <TextInput
          label="Notas"
          value={notes}
          onChangeText={setNotes}
          mode="outlined"
          multiline
          numberOfLines={3}
          style={styles.notesInput}
        />
        
        <Button
          mode="contained"
          onPress={handleSave}
          loading={saving}
          disabled={saving || !currentRoutine}
          style={styles.saveButton}
          icon="content-save"
        >
          Guardar entrenamiento
        </Button>
      </ScrollView>
      
      {/* Modal para seleccionar alternativa */}
      <Portal>
        <Modal
          visible={showAlternativesModal}
          onDismiss={() => {
            setShowAlternativesModal(false);
            setSelectedExerciseIndex(null);
          }}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            Ejercicios alternativos
          </Text>
          <Text variant="bodyMedium" style={styles.modalSubtitle}>
            Selecciona un ejercicio alternativo
          </Text>
          <Divider style={styles.divider} />
          
          {loadingAlternatives ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#6200ee" />
            </View>
          ) : (
            <ScrollView style={styles.modalContent}>
              {alternativeExercises.length === 0 ? (
                <View style={styles.noAlternativesContainer}>
                  <Text style={styles.noAlternatives}>
                    No hay alternativas disponibles
                  </Text>
                  <Text variant="bodySmall" style={styles.noAlternativesHint}>
                    Puedes agregar alternativas personalizadas
                  </Text>
                </View>
              ) : (
                alternativeExercises.map((alt) => (
                  <View key={alt.exercise.exerciseId} style={styles.alternativeItem}>
                    <List.Item
                      title={
                        <View style={styles.alternativeTitleContainer}>
                          <Text>{alt.exercise.name}</Text>
                          {alt.isCustom && (
                            <Chip 
                              compact 
                              mode="flat" 
                              style={styles.customBadge}
                              textStyle={styles.customBadgeText}
                            >
                              Personalizada
                            </Chip>
                          )}
                        </View>
                      }
                      description={alt.exercise.equipments.join(', ')}
                      onPress={() => handleSwapExercise(alt.exercise)}
                      left={(props) => <List.Icon {...props} icon="dumbbell" />}
                      right={() => (
                        <View style={styles.alternativeActions}>
                          <IconButton
                            icon="information-outline"
                            size={20}
                            onPress={() => handleViewAlternativeInfo(alt.exercise)}
                          />
                          {alt.isCustom && (
                            <IconButton
                              icon="delete"
                              iconColor="#f44336"
                              size={20}
                              onPress={() => handleRemoveCustomAlternative(alt.exercise.exerciseId)}
                            />
                          )}
                        </View>
                      )}
                    />
                  </View>
                ))
              )}
            </ScrollView>
          )}
          
          <View style={styles.alternativesModalButtons}>
            <Button 
              mode="contained-tonal"
              icon="plus"
              onPress={handleOpenAddAlternativeModal}
              style={styles.addAlternativeButton}
            >
              Agregar alternativa
            </Button>
            <Button 
              onPress={() => {
                setShowAlternativesModal(false);
                setSelectedExerciseIndex(null);
                setAlternativeExercises([]);
              }}
              style={styles.cancelButton}
            >
              Cerrar
            </Button>
          </View>
        </Modal>

        {/* Modal para agregar alternativa personalizada */}
        <Modal
          visible={showAddAlternativeModal}
          onDismiss={() => {
            setShowAddAlternativeModal(false);
            setSearchQuery('');
            setFilteredExercises([]);
          }}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            Agregar alternativa
          </Text>
          <Text variant="bodyMedium" style={styles.modalSubtitle}>
            Busca un ejercicio para agregar como alternativa
          </Text>
          <Divider style={styles.divider} />
          
          <Searchbar
            placeholder="Buscar ejercicio..."
            onChangeText={handleSearchExercises}
            value={searchQuery}
            style={styles.searchbar}
          />
          
          <ScrollView style={styles.searchResults}>
            {filteredExercises.length === 0 && searchQuery.length >= 2 ? (
              <Text style={styles.noResults}>
                No se encontraron ejercicios
              </Text>
            ) : (
              filteredExercises.map((ex) => (
                <List.Item
                  key={ex.exerciseId}
                  title={ex.name}
                  description={ex.equipments.join(', ')}
                  onPress={() => handleAddCustomAlternative(ex)}
                  left={(props) => <List.Icon {...props} icon="dumbbell" />}
                  right={() => (
                    <View style={styles.searchResultActions}>
                      <IconButton
                        icon="information-outline"
                        size={20}
                        onPress={() => handleViewAlternativeInfo(ex, true)}
                      />
                      <IconButton
                        icon="plus-circle"
                        iconColor="#4caf50"
                        size={24}
                        onPress={() => handleAddCustomAlternative(ex)}
                      />
                    </View>
                  )}
                  style={styles.searchResultItem}
                />
              ))
            )}
          </ScrollView>
          
          <Button 
            onPress={() => {
              setShowAddAlternativeModal(false);
              setSearchQuery('');
              setFilteredExercises([]);
            }}
            style={styles.cancelButton}
          >
            Cancelar
          </Button>
        </Modal>

        {/* Modal de información del ejercicio */}
        <Modal
          visible={showExerciseInfoModal}
          onDismiss={() => {
            setShowExerciseInfoModal(false);
            setExerciseInfo(null);
            setCurrentImageIndex(0);
          }}
          contentContainerStyle={styles.exerciseInfoModal}
        >
          {loadingExerciseInfo ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#6200ee" />
              <Text style={styles.loadingText}>Cargando información...</Text>
            </View>
          ) : exerciseInfo ? (
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Galería de imágenes */}
              {exerciseInfo.images && exerciseInfo.images.length > 0 && (
                <View style={styles.imageGallery}>
                  <Image
                    source={{ uri: exerciseInfo.images[currentImageIndex] }}
                    style={styles.exerciseImage}
                    resizeMode="contain"
                  />
                  
                  {exerciseInfo.images.length > 1 && (
                    <>
                      <TouchableOpacity 
                        style={[styles.navButton, styles.navButtonLeft]} 
                        onPress={handlePrevImage}
                      >
                        <IconButton icon="chevron-left" size={24} iconColor="#fff" />
                      </TouchableOpacity>
                      
                      <TouchableOpacity 
                        style={[styles.navButton, styles.navButtonRight]} 
                        onPress={handleNextImage}
                      >
                        <IconButton icon="chevron-right" size={24} iconColor="#fff" />
                      </TouchableOpacity>
                      
                      <View style={styles.imageCounter}>
                        <Text style={styles.imageCounterText}>
                          {currentImageIndex + 1} / {exerciseInfo.images.length}
                        </Text>
                      </View>
                    </>
                  )}
                </View>
              )}

              {/* Indicadores de imagen */}
              {exerciseInfo.images && exerciseInfo.images.length > 1 && (
                <View style={styles.dotsContainer}>
                  {exerciseInfo.images.map((_, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.dot,
                        index === currentImageIndex && styles.dotActive,
                      ]}
                      onPress={() => setCurrentImageIndex(index)}
                    />
                  ))}
                </View>
              )}
              
              <View style={styles.exerciseInfoContent}>
                <Text variant="headlineSmall" style={styles.exerciseInfoTitle}>
                  {exerciseInfo.name}
                </Text>

                {/* Nivel */}
                {exerciseInfo.level && getLevelLabel(exerciseInfo.level) && (
                  <View style={styles.levelBadge}>
                    <Text style={styles.levelText}>{getLevelLabel(exerciseInfo.level)}</Text>
                  </View>
                )}

                {/* Músculos principales */}
                {exerciseInfo.targetMuscles.length > 0 && (
                  <View style={styles.infoSection}>
                    <Text variant="titleSmall" style={styles.infoSectionTitle}>
                      Músculos principales
                    </Text>
                    <View style={styles.chipsContainer}>
                      {exerciseInfo.targetMuscles.map((muscle, index) => (
                        <Chip key={index} compact style={styles.muscleChip}>
                          {muscle}
                        </Chip>
                      ))}
                    </View>
                  </View>
                )}

                {/* Equipamiento */}
                {exerciseInfo.equipments.length > 0 && (
                  <View style={styles.infoSection}>
                    <Text variant="titleSmall" style={styles.infoSectionTitle}>
                      Equipamiento
                    </Text>
                    <View style={styles.chipsContainer}>
                      {exerciseInfo.equipments.map((eq, index) => (
                        <Chip key={index} compact icon="dumbbell" style={styles.muscleChip}>
                          {eq}
                        </Chip>
                      ))}
                    </View>
                  </View>
                )}

                {/* Músculos secundarios */}
                {exerciseInfo.secondaryMuscles.length > 0 && (
                  <View style={styles.infoSection}>
                    <Text variant="titleSmall" style={styles.infoSectionTitle}>
                      Músculos secundarios
                    </Text>
                    <View style={styles.chipsContainer}>
                      {exerciseInfo.secondaryMuscles.map((muscle, index) => (
                        <Chip key={index} compact mode="outlined" style={styles.muscleChip}>
                          {muscle}
                        </Chip>
                      ))}
                    </View>
                  </View>
                )}

                {/* Instrucciones */}
                {exerciseInfo.instructions.length > 0 && (
                  <View style={styles.infoSection}>
                    <Text variant="titleSmall" style={styles.infoSectionTitle}>
                      Instrucciones
                    </Text>
                    {exerciseInfo.instructions.map((instruction, index) => (
                      <Text key={index} variant="bodyMedium" style={styles.instruction}>
                        {index + 1}. {instruction}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            </ScrollView>
          ) : (
            <View style={styles.errorContainer}>
              <Text>No se encontró información del ejercicio</Text>
            </View>
          )}
          
          <Button 
            onPress={() => {
              setShowExerciseInfoModal(false);
              setExerciseInfo(null);
              setCurrentImageIndex(0);
            }}
            style={styles.closeInfoButton}
            mode="contained"
          >
            Cerrar
          </Button>
        </Modal>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  routineCard: {
    marginBottom: 16,
    overflow: 'hidden',
  },
  routineCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 0,
  },
  routineColorBar: {
    width: 6,
    height: '100%',
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
  routineInfo: {
    marginLeft: 16,
  },
  routineName: {
    fontWeight: '700',
  },
  routineDate: {
    color: '#666',
    marginTop: 2,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 16,
  },
  exerciseContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    elevation: 1,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseNameContainer: {
    flex: 1,
  },
  exerciseName: {
    fontWeight: '600',
    marginBottom: 4,
  },
  exerciseActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  infoButton: {
    margin: 0,
    marginRight: 4,
  },
  alternativeChip: {
    marginLeft: 4,
  },
  alternativeChipText: {
    fontSize: 12,
  },
  alternativeItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  noAlternativesContainer: {
    padding: 32,
    alignItems: 'center',
  },
  noAlternativesHint: {
    textAlign: 'center',
    color: '#999',
    marginTop: 8,
  },
  alternativeTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  customBadge: {
    backgroundColor: '#e3f2fd',
    height: 22,
  },
  customBadgeText: {
    fontSize: 10,
    color: '#1976d2',
  },
  alternativeActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alternativesModalButtons: {
    paddingTop: 8,
  },
  addAlternativeButton: {
    marginBottom: 8,
  },
  searchbar: {
    marginHorizontal: 4,
    marginVertical: 12,
  },
  searchResults: {
    maxHeight: 300,
  },
  searchResultItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  searchResultActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  noResults: {
    padding: 24,
    textAlign: 'center',
    color: '#666',
  },
  addSetButton: {
    marginTop: 8,
  },
  notesInput: {
    marginBottom: 16,
  },
  saveButton: {
    marginBottom: 32,
  },
  modal: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 12,
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalTitle: {
    fontWeight: '700',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  modalSubtitle: {
    paddingHorizontal: 20,
    paddingTop: 4,
    color: '#666',
  },
  divider: {
    marginTop: 16,
  },
  modalContent: {
    maxHeight: 400,
  },
  noAlternatives: {
    padding: 32,
    textAlign: 'center',
    color: '#666',
  },
  cancelButton: {
    marginTop: 8,
    marginBottom: 12,
  },
  // Estilos para el modal de información del ejercicio
  exerciseInfoModal: {
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 12,
    maxHeight: '90%',
    overflow: 'hidden',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
  },
  errorContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageGallery: {
    width: '100%',
    height: 220,
    backgroundColor: '#f0f0f0',
    position: 'relative',
  },
  exerciseImage: {
    width: '100%',
    height: '100%',
  },
  navButton: {
    position: 'absolute',
    top: '50%',
    marginTop: -20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 20,
  },
  navButtonLeft: {
    left: 8,
  },
  navButtonRight: {
    right: 8,
  },
  imageCounter: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  imageCounterText: {
    color: '#fff',
    fontSize: 11,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#ccc',
    marginHorizontal: 3,
  },
  dotActive: {
    backgroundColor: '#6200ee',
    width: 10,
  },
  exerciseInfoContent: {
    padding: 16,
  },
  exerciseInfoTitle: {
    fontWeight: '700',
    marginBottom: 8,
  },
  levelBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  levelText: {
    fontSize: 13,
    fontWeight: '500',
  },
  infoSection: {
    marginBottom: 16,
  },
  infoSectionTitle: {
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  muscleChip: {
    marginRight: 6,
    marginBottom: 6,
  },
  instruction: {
    marginBottom: 8,
    lineHeight: 20,
    color: '#444',
  },
  closeInfoButton: {
    margin: 16,
    marginTop: 8,
  },
});

export default WorkoutDetailScreen;


