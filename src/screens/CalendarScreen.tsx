import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, Alert } from 'react-native';
import { FAB, SegmentedButtons, Text, Portal, Modal, List, Chip, Divider, Button, TextInput } from 'react-native-paper';
import { Calendar, DateData } from 'react-native-calendars';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, CalendarMarkings, Routine, Workout } from '../types';
import { useWorkouts, useRoutines } from '../hooks';
import { WorkoutCard, EmptyState } from '../components';
import { format } from 'date-fns';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const CalendarScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [markedDates, setMarkedDates] = useState<CalendarMarkings>({});
  const [refreshing, setRefreshing] = useState(false);
  const [showRoutineModal, setShowRoutineModal] = useState(false);
  
  const { workouts, loading, currentMonth, changeMonth, getDatesWithWorkouts, getWorkoutsByDate, loadWorkouts, deleteWorkout, saveWorkout, getWorkoutById, markCompleted } = useWorkouts();
  const { routines, loadRoutines } = useRoutines();
  const [dayWorkouts, setDayWorkouts] = useState<any[]>([]);
  
  // Estados para el modal de cambiar fecha
  const [showChangeDateModal, setShowChangeDateModal] = useState(false);
  const [selectedWorkoutForDate, setSelectedWorkoutForDate] = useState<Workout | null>(null);
  const [newDate, setNewDate] = useState('');

  // Cargar fechas con entrenamientos para marcar en el calendario
  useEffect(() => {
    const loadMarkedDates = async () => {
      const dates = await getDatesWithWorkouts(currentMonth);
      const marked: CalendarMarkings = {};
      
      dates.forEach((date) => {
        marked[date] = {
          marked: true,
          dotColor: '#6200ee',
        };
      });
      
      // Marcar fecha seleccionada
      marked[selectedDate] = {
        ...marked[selectedDate],
        selected: true,
        selectedColor: '#6200ee',
      };
      
      setMarkedDates(marked);
    };
    
    loadMarkedDates();
  }, [currentMonth, selectedDate, workouts]);

  // Cargar entrenamientos del día seleccionado y corregir estados incorrectos
  useEffect(() => {
    const loadDayWorkouts = async () => {
      const dayWorkoutsList = await getWorkoutsByDate(selectedDate);
      
      // Verificar y corregir entrenamientos con estado incorrecto
      for (const workout of dayWorkoutsList) {
        const allSetsCompleted = workout.exercises.every(exercise => 
          exercise.sets.every(set => set.completed)
        );
        
        // Si el estado no coincide con la realidad, corregirlo
        if (workout.completed !== allSetsCompleted) {
          await markCompleted(workout.id, allSetsCompleted);
        }
      }
      
      // Recargar después de las correcciones
      const updatedWorkouts = await getWorkoutsByDate(selectedDate);
      setDayWorkouts(updatedWorkouts);
    };
    
    loadDayWorkouts();
  }, [selectedDate, workouts]);

  const handleDayPress = (day: DateData) => {
    setSelectedDate(day.dateString);
  };

  const handleMonthChange = (month: DateData) => {
    changeMonth(month.dateString);
  };

  const handleAddWorkout = () => {
    // Mostrar modal para seleccionar rutina
    setShowRoutineModal(true);
  };

  const handleSelectRoutine = (routine: Routine) => {
    setShowRoutineModal(false);
    navigation.navigate('WorkoutDetail', { 
      date: selectedDate, 
      routineId: routine.id 
    });
  };

  const handleWorkoutPress = (workoutId: string) => {
    navigation.navigate('WorkoutDetail', { workoutId });
  };

  // Alternar estado de completado
  const handleToggleComplete = async (workout: Workout) => {
    try {
      await markCompleted(workout.id, !workout.completed);
      await loadWorkouts();
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar el estado');
    }
  };

  // Eliminar un entrenamiento
  const handleDeleteWorkout = (workout: Workout) => {
    Alert.alert(
      'Eliminar entrenamiento',
      `¿Estás seguro de que quieres eliminar el entrenamiento "${workout.routineName}" del ${workout.date}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteWorkout(workout.id);
              await loadWorkouts();
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el entrenamiento');
            }
          },
        },
      ]
    );
  };

  // Abrir modal para cambiar fecha
  const handleOpenChangeDateModal = (workout: Workout) => {
    setSelectedWorkoutForDate(workout);
    setNewDate(workout.date);
    setShowChangeDateModal(true);
  };

  // Cambiar la fecha del entrenamiento
  const handleChangeWorkoutDate = async () => {
    if (!selectedWorkoutForDate || !newDate) return;

    try {
      // Obtener el workout completo para modificarlo
      const fullWorkout = await getWorkoutById(selectedWorkoutForDate.id);
      if (!fullWorkout) {
        Alert.alert('Error', 'No se encontró el entrenamiento');
        return;
      }

      // Primero eliminar el workout de la fecha anterior
      await deleteWorkout(selectedWorkoutForDate.id);

      // Guardar el workout con la nueva fecha (sin ID para crear uno nuevo)
      await saveWorkout({
        date: newDate,
        routineId: fullWorkout.routineId,
        routineName: fullWorkout.routineName,
        exercises: fullWorkout.exercises,
        duration: fullWorkout.duration,
        notes: fullWorkout.notes,
        completed: fullWorkout.completed,
      });

      setShowChangeDateModal(false);
      setSelectedWorkoutForDate(null);
      setNewDate('');
      
      // Recargar entrenamientos
      await loadWorkouts();
      
      Alert.alert('Éxito', 'Se cambió la fecha del entrenamiento');
    } catch (error) {
      Alert.alert('Error', 'No se pudo cambiar la fecha del entrenamiento');
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadWorkouts();
    setRefreshing(false);
  }, [loadWorkouts]);

  const renderCalendarView = () => (
    <View style={styles.calendarContainer}>
      <Calendar
        current={selectedDate}
        onDayPress={handleDayPress}
        onMonthChange={handleMonthChange}
        markedDates={markedDates}
        theme={{
          todayTextColor: '#6200ee',
          arrowColor: '#6200ee',
          monthTextColor: '#000',
          textMonthFontWeight: '600',
        }}
      />
      
      <View style={styles.selectedDateContainer}>
        <Text variant="titleMedium" style={styles.selectedDateTitle}>
          Entrenamientos del día
        </Text>
        
        {dayWorkouts.length === 0 ? (
          <EmptyState
            icon="calendar-blank"
            title="Sin entrenamientos"
            message="No hay entrenamientos programados para este día"
            actionLabel="Agregar entrenamiento"
            onAction={handleAddWorkout}
          />
        ) : (
          <ScrollView style={styles.dayWorkoutsScroll}>
            {dayWorkouts.map((workout) => (
              <View key={workout.id}>
                <WorkoutCard
                  workout={workout}
                  onPress={() => handleWorkoutPress(workout.id)}
                  onDelete={() => handleDeleteWorkout(workout)}
                  onToggleComplete={() => handleToggleComplete(workout)}
                />
                <View style={styles.workoutActions}>
                  <Chip 
                    icon="calendar-edit" 
                    mode="outlined" 
                    compact
                    onPress={() => handleOpenChangeDateModal(workout)}
                    style={styles.changeDateChip}
                  >
                    Cambiar fecha
                  </Chip>
                </View>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </View>
  );

  const renderListView = () => (
    <ScrollView
      style={styles.listContainer}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {workouts.length === 0 ? (
        <EmptyState
          icon="dumbbell"
          title="Sin entrenamientos"
          message="Aún no has creado ningún entrenamiento"
          actionLabel="Crear entrenamiento"
          onAction={handleAddWorkout}
        />
      ) : (
        workouts.map((workout) => (
          <WorkoutCard
            key={workout.id}
            workout={workout}
            onPress={() => handleWorkoutPress(workout.id)}
          />
        ))
      )}
    </ScrollView>
  );

  const renderRoutineItem = (routine: Routine) => (
    <List.Item
      key={routine.id}
      title={routine.name}
      description={routine.description || `${routine.exercises.length} ejercicios`}
      onPress={() => handleSelectRoutine(routine)}
      left={(props) => (
        <View 
          style={[
            styles.routineColorDot, 
            { backgroundColor: routine.color || '#6200ee' }
          ]} 
        />
      )}
      right={(props) => (
        <Chip mode="outlined" compact>
          {routine.exercises.length} ej.
        </Chip>
      )}
      style={styles.routineItem}
    />
  );

  return (
    <View style={styles.container}>
      <SegmentedButtons
        value={viewMode}
        onValueChange={(value) => setViewMode(value as 'calendar' | 'list')}
        buttons={[
          {
            value: 'calendar',
            label: 'Calendario',
            icon: 'calendar',
          },
          {
            value: 'list',
            label: 'Lista',
            icon: 'format-list-bulleted',
          },
        ]}
        style={styles.segmentedButtons}
      />
      
      {viewMode === 'calendar' ? renderCalendarView() : renderListView()}
      
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={handleAddWorkout}
        label="Entrenar"
      />

      {/* Modal para seleccionar rutina */}
      <Portal>
        <Modal
          visible={showRoutineModal}
          onDismiss={() => setShowRoutineModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            Seleccionar Rutina
          </Text>
          <Text variant="bodyMedium" style={styles.modalSubtitle}>
            Elige una rutina para el {selectedDate}
          </Text>
          <Divider style={styles.divider} />
          
          <ScrollView style={styles.modalContent}>
            {routines.length === 0 ? (
              <View style={styles.emptyRoutines}>
                <Text variant="bodyMedium" style={styles.emptyText}>
                  No tienes rutinas creadas
                </Text>
                <Text 
                  variant="bodySmall" 
                  style={styles.createRoutineLink}
                  onPress={() => {
                    setShowRoutineModal(false);
                    navigation.navigate('RoutineDetail', {});
                  }}
                >
                  Crear una rutina
                </Text>
              </View>
            ) : (
              routines.map(renderRoutineItem)
            )}
          </ScrollView>
        </Modal>

        {/* Modal para cambiar fecha del entrenamiento */}
        <Modal
          visible={showChangeDateModal}
          onDismiss={() => {
            setShowChangeDateModal(false);
            setSelectedWorkoutForDate(null);
            setNewDate('');
          }}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            Cambiar Fecha
          </Text>
          <Text variant="bodyMedium" style={styles.modalSubtitle}>
            Selecciona una nueva fecha para el entrenamiento
          </Text>
          <Divider style={styles.divider} />
          
          <Calendar
            current={newDate || selectedDate}
            onDayPress={(day: DateData) => setNewDate(day.dateString)}
            markedDates={{
              [newDate]: {
                selected: true,
                selectedColor: '#6200ee',
              },
            }}
            theme={{
              todayTextColor: '#6200ee',
              arrowColor: '#6200ee',
            }}
            style={styles.changeDateCalendar}
          />
          
          <View style={styles.changeDateButtons}>
            <Button 
              mode="outlined" 
              onPress={() => {
                setShowChangeDateModal(false);
                setSelectedWorkoutForDate(null);
                setNewDate('');
              }}
              style={styles.changeDateButton}
            >
              Cancelar
            </Button>
            <Button 
              mode="contained" 
              onPress={handleChangeWorkoutDate}
              disabled={!newDate || newDate === selectedWorkoutForDate?.date}
              style={styles.changeDateButton}
            >
              Confirmar
            </Button>
          </View>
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
  segmentedButtons: {
    margin: 16,
  },
  calendarContainer: {
    flex: 1,
  },
  selectedDateContainer: {
    flex: 1,
    marginTop: 16,
  },
  selectedDateTitle: {
    marginHorizontal: 16,
    marginBottom: 8,
    fontWeight: '600',
  },
  dayWorkoutsScroll: {
    flex: 1,
  },
  listContainer: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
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
  routineItem: {
    paddingVertical: 8,
  },
  routineColorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    alignSelf: 'center',
    marginLeft: 16,
    marginRight: 8,
  },
  emptyRoutines: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    color: '#666',
    marginBottom: 8,
  },
  createRoutineLink: {
    color: '#6200ee',
    textDecorationLine: 'underline',
  },
  workoutActions: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    marginBottom: 8,
    marginTop: -4,
  },
  changeDateChip: {
    marginLeft: 8,
  },
  changeDateCalendar: {
    marginVertical: 10,
  },
  changeDateButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: 16,
    gap: 12,
  },
  changeDateButton: {
    minWidth: 100,
  },
});

export default CalendarScreen;


