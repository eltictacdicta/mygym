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
            {exercise.bodyParts.slice(0, 2).map((part, index) => (
              <Chip key={index} style={styles.chip} compact>
                {part}
              </Chip>
            ))}
          </View>
          {exercise.targetMuscles.length > 0 && (
            <Text variant="bodySmall" style={styles.muscles} numberOfLines={1}>
              {exercise.targetMuscles.join(', ')}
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
    height: 24,
  },
  muscles: {
    color: '#666',
  },
});

export default ExerciseCard;


