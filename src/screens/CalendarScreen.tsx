import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { FAB, SegmentedButtons, Text } from 'react-native-paper';
import { Calendar, DateData } from 'react-native-calendars';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, CalendarMarkings } from '../types';
import { useWorkouts } from '../hooks';
import { WorkoutCard, EmptyState } from '../components';
import { format } from 'date-fns';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const CalendarScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [markedDates, setMarkedDates] = useState<CalendarMarkings>({});
  const [refreshing, setRefreshing] = useState(false);
  
  const { workouts, loading, currentMonth, changeMonth, getDatesWithWorkouts, getWorkoutsByDate, loadWorkouts } = useWorkouts();
  const [dayWorkouts, setDayWorkouts] = useState<any[]>([]);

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

  // Cargar entrenamientos del día seleccionado
  useEffect(() => {
    const loadDayWorkouts = async () => {
      const workouts = await getWorkoutsByDate(selectedDate);
      setDayWorkouts(workouts);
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
    navigation.navigate('WorkoutDetail', { date: selectedDate });
  };

  const handleWorkoutPress = (workoutId: string) => {
    navigation.navigate('WorkoutDetail', { workoutId });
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
              <WorkoutCard
                key={workout.id}
                workout={workout}
                onPress={() => handleWorkoutPress(workout.id)}
              />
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
        label="Nuevo"
      />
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
});

export default CalendarScreen;


