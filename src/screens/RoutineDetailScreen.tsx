import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, Image, TouchableOpacity, Dimensions } from 'react-native';
import { TextInput, Button, Text, Portal, Modal, List, Chip, IconButton, Divider, ActivityIndicator, Searchbar } from 'react-native-paper';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList, RoutineExercise, LocalExercise } from '../types';
import { useRoutines, useExercises, useAlternatives } from '../hooks';
import { getAlternativesForExercise as getDefaultAlternatives, getGroupInfo } from '../config/exerciseAlternatives';

type RoutineDetailRouteProp = RouteProp<RootStackParamList, 'RoutineDetail'>;

const COLORS = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#00bcd4', '#009688', '#4caf50', '#ff9800'];

const RoutineDetailScreen: React.FC = () => {
  const route = useRoute<RoutineDetailRouteProp>();
  const navigation = useNavigation();
  const { saveRoutine, getRoutineById } = useRoutines();
  const { exercises, getExerciseById } = useExercises();
  const { 
    getAlternativeExercises, 
    addCustomAlternative, 
    removeCustomAlternative,
    getDefaultAlternatives: getDefaultAltIds,
  } = useAlternatives();
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [routineExercises, setRoutineExercises] = useState<RoutineExercise[]>([]);
  const [saving, setSaving] = useState(false);
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [showColorModal, setShowColorModal] = useState(false);
  
  // Modal de información del ejercicio
  const [showExerciseInfoModal, setShowExerciseInfoModal] = useState(false);
  const [exerciseInfo, setExerciseInfo] = useState<LocalExercise | null>(null);
  const [loadingExerciseInfo, setLoadingExerciseInfo] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Modal de alternativas
  const [showAlternativesModal, setShowAlternativesModal] = useState(false);
  const [selectedExerciseIndex, setSelectedExerciseIndex] = useState<number | null>(null);
  const [alternativeExercises, setAlternativeExercises] = useState<{ exercise: LocalExercise; isCustom: boolean }[]>([]);
  const [loadingAlternatives, setLoadingAlternatives] = useState(false);
  
  // Modal para agregar alternativa personalizada
  const [showAddAlternativeModal, setShowAddAlternativeModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredExercises, setFilteredExercises] = useState<LocalExercise[]>([]);

  useEffect(() => {
    const loadRoutine = async () => {
      if (route.params.routineId) {
        const routine = await getRoutineById(route.params.routineId);
        if (routine) {
          setName(routine.name);
          setDescription(routine.description || '');
          setColor(routine.color || COLORS[0]);
          setRoutineExercises(routine.exercises);
        }
      }
    };
    
    loadRoutine();
  }, [route.params.routineId]);

  const handleAddExercise = async (exerciseId: string) => {
    const exercise = await getExerciseById(exerciseId);
    if (!exercise) return;

    const newExercise: RoutineExercise = {
      exerciseId: exercise.exerciseId,
      exerciseName: exercise.name,
      sets: 3,
      reps: 10,
      restTime: 60,
      order: routineExercises.length,
    };

    setRoutineExercises([...routineExercises, newExercise]);
    setShowExerciseModal(false);
  };

  const handleUpdateExercise = (index: number, field: keyof RoutineExercise, value: any) => {
    const updated = [...routineExercises];
    updated[index] = { ...updated[index], [field]: value };
    setRoutineExercises(updated);
  };

  const handleRemoveExercise = (index: number) => {
    Alert.alert(
      'Eliminar ejercicio',
      '¿Estás seguro de que quieres eliminar este ejercicio de la rutina?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            const updated = routineExercises.filter((_, i) => i !== index);
            // Reordenar
            updated.forEach((ex, i) => { ex.order = i; });
            setRoutineExercises(updated);
          },
        },
      ]
    );
  };

  // Ver información del ejercicio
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

  // Mostrar alternativas para un ejercicio
  const handleShowAlternatives = async (exerciseIndex: number) => {
    setSelectedExerciseIndex(exerciseIndex);
    setLoadingAlternatives(true);
    setShowAlternativesModal(true);
    
    const exercise = routineExercises[exerciseIndex];
    
    // Cargar alternativas (predefinidas + personalizadas)
    const alternatives = await getAlternativeExercises(exercise.exerciseId);
    
    setAlternativeExercises(alternatives);
    setLoadingAlternatives(false);
  };

  // Recargar alternativas
  const reloadAlternatives = async () => {
    if (selectedExerciseIndex === null) return;
    const exercise = routineExercises[selectedExerciseIndex];
    setLoadingAlternatives(true);
    const alternatives = await getAlternativeExercises(exercise.exerciseId);
    setAlternativeExercises(alternatives);
    setLoadingAlternatives(false);
  };

  // Cambiar ejercicio por un alternativo
  const handleSwapExercise = (newExercise: LocalExercise) => {
    if (selectedExerciseIndex === null) return;
    
    const updated = [...routineExercises];
    updated[selectedExerciseIndex] = {
      ...updated[selectedExerciseIndex],
      exerciseId: newExercise.exerciseId,
      exerciseName: newExercise.name,
    };
    
    setRoutineExercises(updated);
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
    const currentExercise = routineExercises[selectedExerciseIndex];
    
    // Filtrar ejercicios que no sean el actual ni estén ya como alternativas
    const existingAltIds = alternativeExercises.map(a => a.exercise.exerciseId);
    const filtered = exercises.filter(ex => 
      ex.exerciseId !== currentExercise.exerciseId &&
      !existingAltIds.includes(ex.exerciseId) &&
      ex.name.toLowerCase().includes(query.toLowerCase())
    );
    
    setFilteredExercises(filtered.slice(0, 10)); // Limitar resultados
  };

  // Agregar alternativa personalizada
  const handleAddCustomAlternative = async (alternativeExercise: LocalExercise) => {
    if (selectedExerciseIndex === null) return;
    const currentExercise = routineExercises[selectedExerciseIndex];
    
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
    const currentExercise = routineExercises[selectedExerciseIndex];
    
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
              // Recargar alternativas
              await reloadAlternatives();
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar la alternativa');
            }
          },
        },
      ]
    );
  };

  // Ver info de un alternativo (puede venir del modal de alternativas o de búsqueda)
  const handleViewAlternativeInfo = async (exercise: LocalExercise, fromAddModal?: boolean) => {
    if (fromAddModal) {
      setShowAddAlternativeModal(false);
    } else {
      setShowAlternativesModal(false);
    }
    setExerciseInfo(exercise);
    setCurrentImageIndex(0);
    setShowExerciseInfoModal(true);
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

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Debes ingresar un nombre para la rutina');
      return;
    }

    if (routineExercises.length === 0) {
      Alert.alert('Error', 'Debes agregar al menos un ejercicio');
      return;
    }

    try {
      setSaving(true);
      await saveRoutine(
        {
          name,
          description,
          color,
          exercises: routineExercises,
        },
        route.params.routineId
      );
      Alert.alert('Éxito', 'Rutina guardada');
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', 'No se pudo guardar la rutina');
    } finally {
      setSaving(false);
    }
  };

  // Obtener número de alternativas para un ejercicio
  const getAlternativesCount = (exerciseId: string): number => {
    return getAlternativesForExercise(exerciseId).length;
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <TextInput
          label="Nombre de la rutina"
          value={name}
          onChangeText={setName}
          mode="outlined"
          style={styles.input}
        />
        
        <TextInput
          label="Descripción (opcional)"
          value={description}
          onChangeText={setDescription}
          mode="outlined"
          multiline
          numberOfLines={3}
          style={styles.input}
        />
        
        <View style={styles.colorSection}>
          <Text variant="titleSmall" style={styles.colorLabel}>
            Color identificador
          </Text>
          <Button
            mode="outlined"
            onPress={() => setShowColorModal(true)}
            style={[styles.colorButton, { borderColor: color }]}
          >
            <View style={[styles.colorPreview, { backgroundColor: color }]} />
          </Button>
        </View>
        
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Ejercicios ({routineExercises.length})
        </Text>
        
        {routineExercises.map((exercise, index) => {
          const alternativesCount = getAlternativesCount(exercise.exerciseId);
          const groupInfo = getGroupInfo(exercise.exerciseId);
          
          return (
            <View key={index} style={styles.exerciseContainer}>
              <View style={styles.exerciseHeader}>
                <View style={styles.exerciseNameSection}>
                  <Text variant="titleSmall" style={styles.exerciseName}>
                    {exercise.exerciseName}
                  </Text>
                  {groupInfo && (
                    <Text variant="bodySmall" style={styles.groupName}>
                      {groupInfo.groupName}
                    </Text>
                  )}
                </View>
                <IconButton
                  icon="delete"
                  iconColor="#f44336"
                  size={20}
                  onPress={() => handleRemoveExercise(index)}
                />
              </View>
              
              {/* Botones de acción */}
              <View style={styles.exerciseActions}>
                <Chip 
                  icon="information-outline" 
                  mode="outlined" 
                  compact
                  onPress={() => handleShowExerciseInfo(exercise.exerciseId)}
                  style={styles.actionChip}
                >
                  Ver info
                </Chip>
                {alternativesCount > 0 && (
                  <Chip 
                    icon="swap-horizontal" 
                    mode="outlined" 
                    compact
                    onPress={() => handleShowAlternatives(index)}
                    style={styles.actionChip}
                  >
                    {alternativesCount} alternativo{alternativesCount > 1 ? 's' : ''}
                  </Chip>
                )}
              </View>
              
              <View style={styles.exerciseInputs}>
                <TextInput
                  label="Sets"
                  value={exercise.sets.toString()}
                  onChangeText={(value) => handleUpdateExercise(index, 'sets', parseInt(value, 10) || 0)}
                  keyboardType="number-pad"
                  mode="outlined"
                  dense
                  style={styles.smallInput}
                />
                <TextInput
                  label="Reps"
                  value={exercise.reps.toString()}
                  onChangeText={(value) => handleUpdateExercise(index, 'reps', parseInt(value, 10) || 0)}
                  keyboardType="number-pad"
                  mode="outlined"
                  dense
                  style={styles.smallInput}
                />
                <TextInput
                  label="Descanso (s)"
                  value={exercise.restTime?.toString() || ''}
                  onChangeText={(value) => handleUpdateExercise(index, 'restTime', parseInt(value, 10) || undefined)}
                  keyboardType="number-pad"
                  mode="outlined"
                  dense
                  style={styles.smallInput}
                />
              </View>
            </View>
          );
        })}
        
        <Button
          mode="contained"
          onPress={() => setShowExerciseModal(true)}
          style={styles.addExerciseButton}
          icon="plus"
        >
          Agregar ejercicio
        </Button>
        
        <Button
          mode="contained"
          onPress={handleSave}
          loading={saving}
          disabled={saving}
          style={styles.saveButton}
          icon="content-save"
        >
          Guardar rutina
        </Button>
      </ScrollView>
      
      <Portal>
        {/* Modal para seleccionar ejercicio */}
        <Modal
          visible={showExerciseModal}
          onDismiss={() => setShowExerciseModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            Seleccionar ejercicio
          </Text>
          <ScrollView style={styles.modalContent}>
            {exercises.map((exercise) => {
              const altCount = getAlternativesCount(exercise.exerciseId);
              return (
                <List.Item
                  key={exercise.exerciseId}
                  title={exercise.name}
                  description={exercise.bodyParts.join(', ')}
                  onPress={() => handleAddExercise(exercise.exerciseId)}
                  left={(props) => <List.Icon {...props} icon="dumbbell" />}
                  right={() => altCount > 0 && (
                    <Chip compact mode="outlined" style={styles.altCountChip}>
                      {altCount} alt.
                    </Chip>
                  )}
                />
              );
            })}
          </ScrollView>
          <Button onPress={() => setShowExerciseModal(false)}>
            Cancelar
          </Button>
        </Modal>
        
        {/* Modal para seleccionar color */}
        <Modal
          visible={showColorModal}
          onDismiss={() => setShowColorModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            Seleccionar color
          </Text>
          <View style={styles.colorsGrid}>
            {COLORS.map((c) => (
              <Chip
                key={c}
                selected={color === c}
                onPress={() => {
                  setColor(c);
                  setShowColorModal(false);
                }}
                style={[styles.colorChip, { backgroundColor: c }]}
              >
                {' '}
              </Chip>
            ))}
          </View>
          <Button onPress={() => setShowColorModal(false)}>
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
                      {exerciseInfo.targetMuscles.map((muscle, idx) => (
                        <Chip key={idx} compact style={styles.muscleChip}>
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
                      {exerciseInfo.equipments.map((eq, idx) => (
                        <Chip key={idx} compact icon="dumbbell" style={styles.muscleChip}>
                          {eq}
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
                    {exerciseInfo.instructions.map((instruction, idx) => (
                      <Text key={idx} variant="bodyMedium" style={styles.instruction}>
                        {idx + 1}. {instruction}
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

        {/* Modal de alternativas */}
        <Modal
          visible={showAlternativesModal}
          onDismiss={() => {
            setShowAlternativesModal(false);
            setSelectedExerciseIndex(null);
            setAlternativeExercises([]);
          }}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            Ejercicios alternativos
          </Text>
          <Text variant="bodyMedium" style={styles.modalSubtitle}>
            Selecciona para cambiar el ejercicio principal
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
  input: {
    marginBottom: 16,
  },
  colorSection: {
    marginBottom: 16,
  },
  colorLabel: {
    marginBottom: 8,
  },
  colorButton: {
    alignSelf: 'flex-start',
  },
  colorPreview: {
    width: 40,
    height: 20,
    borderRadius: 4,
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
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  exerciseNameSection: {
    flex: 1,
  },
  exerciseName: {
    fontWeight: '600',
  },
  groupName: {
    color: '#666',
    marginTop: 2,
  },
  exerciseActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  actionChip: {
    marginRight: 4,
  },
  exerciseInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  smallInput: {
    flex: 1,
    marginHorizontal: 4,
    minWidth: 70,
  },
  addExerciseButton: {
    marginBottom: 16,
  },
  saveButton: {
    marginBottom: 32,
  },
  modal: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 12,
    maxHeight: '80%',
  },
  modalTitle: {
    fontWeight: '700',
    marginBottom: 4,
  },
  modalSubtitle: {
    color: '#666',
    marginBottom: 8,
  },
  divider: {
    marginVertical: 8,
  },
  modalContent: {
    maxHeight: 400,
  },
  colorsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  colorChip: {
    width: 60,
    height: 40,
    marginRight: 12,
    marginBottom: 12,
  },
  altCountChip: {
    alignSelf: 'center',
  },
  // Estilos para el modal de información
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
    height: 200,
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
  // Estilos para alternativas
  alternativeItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  noAlternativesContainer: {
    padding: 32,
    alignItems: 'center',
  },
  noAlternatives: {
    textAlign: 'center',
    color: '#666',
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
  cancelButton: {
    marginTop: 8,
  },
  // Estilos para agregar alternativa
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
});

export default RoutineDetailScreen;
