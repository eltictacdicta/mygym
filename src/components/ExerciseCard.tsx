import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Card, Text, Chip } from 'react-native-paper';
import { LocalExercise } from '../types';

interface ExerciseCardProps {
  exercise: LocalExercise;
  onPress?: () => void;
}

const ExerciseCard: React.FC<ExerciseCardProps> = ({ exercise, onPress }) => {
  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content style={styles.content}>
        <View style={styles.imageContainer}>
          {exercise.imageUrl ? (
            <Image
              source={{ uri: exercise.imageUrl }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.placeholderImage}>
              <Text>Sin imagen</Text>
            </View>
          )}
        </View>
        <View style={styles.infoContainer}>
          <Text variant="titleMedium" style={styles.title} numberOfLines={2}>
            {exercise.name}
          </Text>
          <View style={styles.chipsContainer}>
            {exercise.targetMuscles.slice(0, 2).map((muscle, index) => (
              <Chip 
                key={index} 
                style={styles.chip} 
                textStyle={styles.chipText}
                compact
              >
                {muscle}
              </Chip>
            ))}
            {exercise.level && (
              <Chip 
                style={[
                  styles.chip, 
                  styles.levelChip,
                  exercise.level === 'beginner' && styles.levelBeginner,
                  exercise.level === 'intermediate' && styles.levelIntermediate,
                  exercise.level === 'expert' && styles.levelExpert,
                ]} 
                compact
              >
                {exercise.level === 'beginner' ? '🟢' : exercise.level === 'intermediate' ? '🟡' : '🔴'}
              </Chip>
            )}
          </View>
          {exercise.equipments && exercise.equipments.length > 0 && (
            <Text variant="bodySmall" style={styles.muscles} numberOfLines={1}>
              {exercise.equipments.join(', ')}
            </Text>
          )}
        </View>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 8,
    marginHorizontal: 16,
  },
  content: {
    flexDirection: 'row',
    padding: 12,
  },
  imageContainer: {
    width: 80,
    height: 80,
    marginRight: 12,
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    marginBottom: 4,
    fontWeight: '600',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
    marginBottom: 4,
  },
  chip: {
    marginRight: 4,
    marginBottom: 4,
  },
  chipText: {
    fontSize: 11,
  },
  muscles: {
    color: '#666',
  },
  levelChip: {
    minWidth: 30,
  },
  levelBeginner: {
    backgroundColor: '#e8f5e9',
  },
  levelIntermediate: {
    backgroundColor: '#fff8e1',
  },
  levelExpert: {
    backgroundColor: '#ffebee',
  },
});

export default ExerciseCard;


