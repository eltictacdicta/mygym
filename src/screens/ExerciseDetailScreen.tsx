import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Image } from 'react-native';
import { Text, Button, Chip, ActivityIndicator } from 'react-native-paper';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList, LocalExercise } from '../types';
import { useExercises } from '../hooks';

type ExerciseDetailRouteProp = RouteProp<RootStackParamList, 'ExerciseDetail'>;

const ExerciseDetailScreen: React.FC = () => {
  const route = useRoute<ExerciseDetailRouteProp>();
  const navigation = useNavigation();
  const { getExerciseById } = useExercises();
  const [exercise, setExercise] = useState<LocalExercise | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadExercise = async () => {
      const ex = await getExerciseById(route.params.exerciseId);
      setExercise(ex);
      setLoading(false);
    };
    
    loadExercise();
  }, [route.params.exerciseId]);

  const handleViewHistory = () => {
    navigation.navigate('ExerciseHistory', { exerciseId: route.params.exerciseId });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!exercise) {
    return (
      <View style={styles.errorContainer}>
        <Text>Ejercicio no encontrado</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {exercise.imageUrl && (
        <Image
          source={{ uri: exercise.imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
      )}
      
      <View style={styles.content}>
        <Text variant="headlineMedium" style={styles.title}>
          {exercise.name}
        </Text>
        
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Partes del cuerpo
          </Text>
          <View style={styles.chipsContainer}>
            {exercise.bodyParts.map((part, index) => (
              <Chip key={index} style={styles.chip}>
                {part}
              </Chip>
            ))}
          </View>
        </View>
        
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Equipamiento
          </Text>
          <View style={styles.chipsContainer}>
            {exercise.equipments.map((eq, index) => (
              <Chip key={index} style={styles.chip} icon="dumbbell">
                {eq}
              </Chip>
            ))}
          </View>
        </View>
        
        <View style={styles.section}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Músculos principales
          </Text>
          <View style={styles.chipsContainer}>
            {exercise.targetMuscles.map((muscle, index) => (
              <Chip key={index} style={styles.chip}>
                {muscle}
              </Chip>
            ))}
          </View>
        </View>
        
        {exercise.secondaryMuscles.length > 0 && (
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Músculos secundarios
            </Text>
            <View style={styles.chipsContainer}>
              {exercise.secondaryMuscles.map((muscle, index) => (
                <Chip key={index} style={styles.chip}>
                  {muscle}
                </Chip>
              ))}
            </View>
          </View>
        )}
        
        {exercise.instructions.length > 0 && (
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Instrucciones
            </Text>
            {exercise.instructions.map((instruction, index) => (
              <Text key={index} variant="bodyMedium" style={styles.instruction}>
                {index + 1}. {instruction}
              </Text>
            ))}
          </View>
        )}
        
        <Button
          mode="contained"
          onPress={handleViewHistory}
          style={styles.historyButton}
          icon="chart-line"
        >
          Ver historial de este ejercicio
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: 250,
  },
  content: {
    padding: 16,
  },
  title: {
    fontWeight: '700',
    marginBottom: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 8,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    marginRight: 8,
    marginBottom: 8,
  },
  instruction: {
    marginBottom: 8,
    lineHeight: 22,
  },
  historyButton: {
    marginTop: 16,
    marginBottom: 32,
  },
});

export default ExerciseDetailScreen;


