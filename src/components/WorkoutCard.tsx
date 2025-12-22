import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, Chip, IconButton } from 'react-native-paper';
import { Workout } from '../types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface WorkoutCardProps {
  workout: Workout;
  onPress?: () => void;
  onDelete?: () => void;
  onToggleComplete?: () => void;
}

const WorkoutCard: React.FC<WorkoutCardProps> = ({
  workout,
  onPress,
  onDelete,
  onToggleComplete,
}) => {
  const formattedDate = format(parseISO(workout.date), 'dd MMM yyyy', { locale: es });
  const exerciseCount = workout.exercises.length;

  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text variant="titleMedium" style={styles.routineName}>
              {workout.routineName || 'Entrenamiento'}
            </Text>
            {workout.completed && (
              <Chip icon="check" style={styles.completedChip} compact>
                Completado
              </Chip>
            )}
          </View>
          <View style={styles.actions}>
            {onToggleComplete && (
              <IconButton
                icon={workout.completed ? 'checkbox-marked' : 'checkbox-blank-outline'}
                size={20}
                onPress={onToggleComplete}
              />
            )}
            {onDelete && (
              <IconButton
                icon="delete"
                size={20}
                onPress={onDelete}
              />
            )}
          </View>
        </View>
        
        <Text variant="bodySmall" style={styles.date}>
          {formattedDate} • {exerciseCount} {exerciseCount === 1 ? 'ejercicio' : 'ejercicios'}
        </Text>
        
        {workout.exercises.length > 0 && (
          <View style={styles.exercisesList}>
            {workout.exercises.slice(0, 3).map((ex, index) => (
              <Text key={index} variant="bodySmall" style={styles.exerciseName}>
                • {ex.exerciseName}
              </Text>
            ))}
            {workout.exercises.length > 3 && (
              <Text variant="bodySmall" style={styles.moreExercises}>
                +{workout.exercises.length - 3} más
              </Text>
            )}
          </View>
        )}
        
        {workout.notes && (
          <Text variant="bodySmall" style={styles.notes} numberOfLines={2}>
            {workout.notes}
          </Text>
        )}
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 8,
    marginHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  routineName: {
    fontWeight: '700',
    marginRight: 8,
  },
  date: {
    color: '#666',
    marginBottom: 8,
  },
  completedChip: {
    backgroundColor: '#4caf50',
  },
  actions: {
    flexDirection: 'row',
  },
  exercisesList: {
    marginTop: 4,
  },
  exerciseName: {
    color: '#444',
    marginBottom: 2,
  },
  moreExercises: {
    color: '#666',
    fontStyle: 'italic',
    marginTop: 2,
  },
  notes: {
    marginTop: 8,
    color: '#666',
    fontStyle: 'italic',
  },
});

export default WorkoutCard;


