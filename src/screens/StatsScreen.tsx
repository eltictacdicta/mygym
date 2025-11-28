import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, List, ActivityIndicator } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useWorkouts, useExerciseHistory } from '../hooks';
import { EmptyState } from '../components';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const StatsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { workouts } = useWorkouts();
  const { getMostFrequent } = useExerciseHistory();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalWorkouts: 0,
    completedWorkouts: 0,
    totalExercises: 0,
    uniqueExercises: 0,
  });
  const [mostFrequent, setMostFrequent] = useState<any[]>([]);

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      
      // Calcular estadísticas
      const completed = workouts.filter((w) => w.completed);
      const exerciseIds = new Set<string>();
      let totalExercises = 0;
      
      workouts.forEach((workout) => {
        totalExercises += workout.exercises.length;
        workout.exercises.forEach((ex) => {
          exerciseIds.add(ex.exerciseId);
        });
      });
      
      setStats({
        totalWorkouts: workouts.length,
        completedWorkouts: completed.length,
        totalExercises,
        uniqueExercises: exerciseIds.size,
      });
      
      // Obtener ejercicios más frecuentes
      const frequent = await getMostFrequent(10);
      setMostFrequent(frequent);
      
      setLoading(false);
    };
    
    loadStats();
  }, [workouts]);

  const handleExercisePress = (exerciseId: string) => {
    navigation.navigate('ExerciseHistory', { exerciseId });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (workouts.length === 0) {
    return (
      <EmptyState
        icon="chart-line"
        title="Sin estadísticas"
        message="Comienza a entrenar para ver tus estadísticas y progreso"
      />
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.cardTitle}>
            Resumen general
          </Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text variant="displaySmall" style={styles.statValue}>
                {stats.totalWorkouts}
              </Text>
              <Text variant="bodyMedium" style={styles.statLabel}>
                Entrenamientos
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text variant="displaySmall" style={styles.statValue}>
                {stats.completedWorkouts}
              </Text>
              <Text variant="bodyMedium" style={styles.statLabel}>
                Completados
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text variant="displaySmall" style={styles.statValue}>
                {stats.totalExercises}
              </Text>
              <Text variant="bodyMedium" style={styles.statLabel}>
                Ejercicios realizados
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text variant="displaySmall" style={styles.statValue}>
                {stats.uniqueExercises}
              </Text>
              <Text variant="bodyMedium" style={styles.statLabel}>
                Ejercicios únicos
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>
      
      {mostFrequent.length > 0 && (
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.cardTitle}>
              Ejercicios más frecuentes
            </Text>
            
            {mostFrequent.map((item, index) => (
              <List.Item
                key={item.exerciseId}
                title={item.exerciseName}
                description={`${item.frequency} ${item.frequency === 1 ? 'vez' : 'veces'}`}
                left={(props) => (
                  <View style={styles.rankContainer}>
                    <Text variant="titleLarge" style={styles.rank}>
                      {index + 1}
                    </Text>
                  </View>
                )}
                right={(props) => <List.Icon {...props} icon="chevron-right" />}
                onPress={() => handleExercisePress(item.exerciseId)}
                style={styles.listItem}
              />
            ))}
          </Card.Content>
        </Card>
      )}
      
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.cardTitle}>
            Tasa de completación
          </Text>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${stats.totalWorkouts > 0 ? (stats.completedWorkouts / stats.totalWorkouts) * 100 : 0}%`,
                  },
                ]}
              />
            </View>
            <Text variant="headlineSmall" style={styles.percentage}>
              {stats.totalWorkouts > 0
                ? Math.round((stats.completedWorkouts / stats.totalWorkouts) * 100)
                : 0}
              %
            </Text>
          </View>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    margin: 16,
  },
  cardTitle: {
    fontWeight: '700',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    minWidth: '40%',
    marginBottom: 16,
  },
  statValue: {
    fontWeight: '700',
    color: '#6200ee',
  },
  statLabel: {
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
  listItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  rankContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6200ee',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  rank: {
    color: '#fff',
    fontWeight: '700',
  },
  progressContainer: {
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 20,
    backgroundColor: '#e0e0e0',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4caf50',
  },
  percentage: {
    fontWeight: '700',
    color: '#4caf50',
  },
});

export default StatsScreen;


