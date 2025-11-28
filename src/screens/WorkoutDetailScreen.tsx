import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Text, FAB, Portal, Modal, List } from 'react-native-paper';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList, WorkoutExercise, ExerciseSet, Routine } from '../types';
import { useWorkouts, useExercises, useLastRecord, useRoutines } from '../hooks';
import { ExerciseSetInput } from '../components';
import { format } from 'date-fns';

type WorkoutDetailRouteProp = RouteProp<RootStackParamList, 'WorkoutDetail'>;

const WorkoutDetailScreen: React.FC = () => {
  const route = useRoute<WorkoutDetailRouteProp>();
  const navigation = useNavigation();
  const { saveWorkout, getWorkoutById } = useWorkouts();
  const { exercises, getExerciseById } = useExercises();
  const { getRecommendation } = useLastRecord();
  const { getRoutineById } = useRoutines();
  
  const [date, setDate] = useState(route.params.date || format(new Date(), 'yyyy-MM-dd'));
  const [workoutExercises, setWorkoutExercises] = useState<WorkoutExercise[]>([]);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [showExerciseModal, setShowExerciseModal] = useState(false);

  useEffect(() => {
    const loadWorkout = async () => {
      if (route.params.workoutId) {
        const workout = await getWorkoutById(route.params.workoutId);
        if (workout) {
          setDate(workout.date);
          setWorkoutExercises(workout.exercises);
          setNotes(workout.notes || '');
        }
      } else if (route.params.routineId) {
        // Cargar desde rutina
        const routine = await getRoutineById(route.params.routineId);
        if (routine) {
          const exercises = await Promise.all(
            routine.exercises.map(async (ex) => {
              const recommendation = await getRecommendation(ex.exerciseId);
              const sets: ExerciseSet[] = Array.from({ length: ex.sets }, (_, i) => ({
                setNumber: i + 1,
                reps: recommendation?.suggestedReps || ex.reps,
                weight: recommendation?.suggestedWeight || 0,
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

  const handleAddExercise = async (exerciseId: string) => {
    const exercise = await getExerciseById(exerciseId);
    if (!exercise) return;

    const recommendation = await getRecommendation(exerciseId);
    
    const newExercise: WorkoutExercise = {
      id: `${exerciseId}_${Date.now()}`,
      exerciseId: exercise.exerciseId,
      exerciseName: exercise.name,
      sets: [
        {
          setNumber: 1,
          reps: recommendation?.suggestedReps || 10,
          weight: recommendation?.suggestedWeight || 0,
          completed: false,
        },
      ],
      order: workoutExercises.length,
    };

    setWorkoutExercises([...workoutExercises, newExercise]);
    setShowExerciseModal(false);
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

    try {
      setSaving(true);
      await saveWorkout(
        {
          date,
          exercises: workoutExercises,
          notes,
          completed: true,
        },
        route.params.workoutId
      );
      Alert.alert('Éxito', 'Entrenamiento guardado');
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', 'No se pudo guardar el entrenamiento');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <TextInput
          label="Fecha"
          value={date}
          mode="outlined"
          editable={false}
          style={styles.input}
        />
        
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Ejercicios
        </Text>
        
        {workoutExercises.map((exercise, exerciseIndex) => (
          <View key={exercise.id} style={styles.exerciseContainer}>
            <View style={styles.exerciseHeader}>
              <Text variant="titleSmall" style={styles.exerciseName}>
                {exercise.exerciseName}
              </Text>
              <Button
                mode="text"
                onPress={() => handleRemoveExercise(exerciseIndex)}
                textColor="#f44336"
              >
                Eliminar
              </Button>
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
            >
              Agregar serie
            </Button>
          </View>
        ))}
        
        <Button
          mode="contained"
          onPress={() => setShowExerciseModal(true)}
          style={styles.addExerciseButton}
          icon="plus"
        >
          Agregar ejercicio
        </Button>
        
        <TextInput
          label="Notas"
          value={notes}
          onChangeText={setNotes}
          mode="outlined"
          multiline
          numberOfLines={4}
          style={styles.notesInput}
        />
        
        <Button
          mode="contained"
          onPress={handleSave}
          loading={saving}
          disabled={saving}
          style={styles.saveButton}
          icon="content-save"
        >
          Guardar entrenamiento
        </Button>
      </ScrollView>
      
      <Portal>
        <Modal
          visible={showExerciseModal}
          onDismiss={() => setShowExerciseModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            Seleccionar ejercicio
          </Text>
          <ScrollView style={styles.modalContent}>
            {exercises.map((exercise) => (
              <List.Item
                key={exercise.exerciseId}
                title={exercise.name}
                description={exercise.bodyParts.join(', ')}
                onPress={() => handleAddExercise(exercise.exerciseId)}
                left={(props) => <List.Icon {...props} icon="dumbbell" />}
              />
            ))}
          </ScrollView>
          <Button onPress={() => setShowExerciseModal(false)}>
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
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 16,
  },
  exerciseContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  exerciseName: {
    flex: 1,
    fontWeight: '600',
  },
  addSetButton: {
    marginTop: 8,
  },
  addExerciseButton: {
    marginBottom: 16,
  },
  notesInput: {
    marginBottom: 16,
  },
  saveButton: {
    marginBottom: 32,
  },
  modal: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
    maxHeight: '80%',
  },
  modalTitle: {
    marginBottom: 16,
    fontWeight: '600',
  },
  modalContent: {
    maxHeight: 400,
  },
});

export default WorkoutDetailScreen;


