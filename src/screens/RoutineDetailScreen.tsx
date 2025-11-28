import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Text, Portal, Modal, List, Chip } from 'react-native-paper';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList, RoutineExercise } from '../types';
import { useRoutines, useExercises } from '../hooks';

type RoutineDetailRouteProp = RouteProp<RootStackParamList, 'RoutineDetail'>;

const COLORS = ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5', '#2196f3', '#00bcd4', '#009688', '#4caf50', '#ff9800'];

const RoutineDetailScreen: React.FC = () => {
  const route = useRoute<RoutineDetailRouteProp>();
  const navigation = useNavigation();
  const { saveRoutine, getRoutineById } = useRoutines();
  const { exercises, getExerciseById } = useExercises();
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [routineExercises, setRoutineExercises] = useState<RoutineExercise[]>([]);
  const [saving, setSaving] = useState(false);
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [showColorModal, setShowColorModal] = useState(false);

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
            setRoutineExercises(updated);
          },
        },
      ]
    );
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
          Ejercicios
        </Text>
        
        {routineExercises.map((exercise, index) => (
          <View key={index} style={styles.exerciseContainer}>
            <View style={styles.exerciseHeader}>
              <Text variant="titleSmall" style={styles.exerciseName}>
                {exercise.exerciseName}
              </Text>
              <Button
                mode="text"
                onPress={() => handleRemoveExercise(index)}
                textColor="#f44336"
              >
                Eliminar
              </Button>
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
        ))}
        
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
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseName: {
    flex: 1,
    fontWeight: '600',
  },
  exerciseInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  smallInput: {
    flex: 1,
    marginHorizontal: 4,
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
});

export default RoutineDetailScreen;


