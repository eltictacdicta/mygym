import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, IconButton, Chip } from 'react-native-paper';
import { Routine } from '../types';

interface RoutineCardProps {
  routine: Routine;
  onPress?: () => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  onSchedule?: () => void;
}

const RoutineCard: React.FC<RoutineCardProps> = ({
  routine,
  onPress,
  onDelete,
  onDuplicate,
  onSchedule,
}) => {
  const exerciseCount = routine.exercises.length;

  return (
    <Card style={[styles.card, routine.color && { borderLeftColor: routine.color, borderLeftWidth: 4 }]} onPress={onPress}>
      <Card.Content>
        <View style={styles.header}>
          <Text variant="titleMedium" style={styles.title}>
            {routine.name}
          </Text>
          <View style={styles.actions}>
            {onSchedule && (
              <IconButton
                icon="calendar-plus"
                size={20}
                onPress={onSchedule}
              />
            )}
            {onDuplicate && (
              <IconButton
                icon="content-copy"
                size={20}
                onPress={onDuplicate}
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
        
        {routine.description && (
          <Text variant="bodyMedium" style={styles.description} numberOfLines={2}>
            {routine.description}
          </Text>
        )}
        
        <View style={styles.info}>
          <Chip icon="dumbbell" style={styles.chip} compact>
            {exerciseCount} {exerciseCount === 1 ? 'ejercicio' : 'ejercicios'}
          </Chip>
        </View>
        
        {routine.exercises.length > 0 && (
          <View style={styles.exercisesList}>
            {routine.exercises.slice(0, 3).map((ex, index) => (
              <Text key={index} variant="bodySmall" style={styles.exerciseName}>
                • {ex.exerciseName} - {ex.sets}x{ex.reps}
              </Text>
            ))}
            {routine.exercises.length > 3 && (
              <Text variant="bodySmall" style={styles.moreExercises}>
                +{routine.exercises.length - 3} más
              </Text>
            )}
          </View>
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
    marginBottom: 8,
  },
  title: {
    flex: 1,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
  },
  description: {
    color: '#666',
    marginBottom: 8,
  },
  info: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  chip: {
    marginRight: 4,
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
});

export default RoutineCard;


