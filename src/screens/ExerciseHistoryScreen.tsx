import React, { useEffect } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, ActivityIndicator } from 'react-native-paper';
import { RouteProp, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../types';
import { useExerciseHistory } from '../hooks';
import { HistoryRecord, EmptyState } from '../components';

type ExerciseHistoryRouteProp = RouteProp<RootStackParamList, 'ExerciseHistory'>;

const ExerciseHistoryScreen: React.FC = () => {
  const route = useRoute<ExerciseHistoryRouteProp>();
  const { history, loading, loadHistory } = useExerciseHistory();

  useEffect(() => {
    loadHistory(route.params.exerciseId);
  }, [route.params.exerciseId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!history || history.records.length === 0) {
    return (
      <EmptyState
        icon="chart-line"
        title="Sin historial"
        message="Aún no has registrado entrenamientos con este ejercicio"
      />
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.statsCard}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.exerciseName}>
            {history.exerciseName}
          </Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text variant="headlineMedium" style={styles.statValue}>
                {history.stats.totalWorkouts}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                Entrenamientos
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text variant="headlineMedium" style={styles.statValue}>
                {history.stats.maxWeight}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                Peso máximo (kg)
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text variant="headlineMedium" style={styles.statValue}>
                {history.stats.averageWeight.toFixed(1)}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                Peso promedio (kg)
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text variant="headlineMedium" style={styles.statValue}>
                {(history.stats.totalVolume / 1000).toFixed(1)}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>
                Volumen total (ton)
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>
      
      <View style={styles.recordsSection}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Récords personales
        </Text>
        
        <Card style={styles.recordCard}>
          <Card.Content>
            <Text variant="titleSmall" style={styles.recordTitle}>
              Peso máximo
            </Text>
            <HistoryRecord
              record={history.stats.personalRecords.maxWeight}
              showTrend={false}
            />
          </Card.Content>
        </Card>
        
        <Card style={styles.recordCard}>
          <Card.Content>
            <Text variant="titleSmall" style={styles.recordTitle}>
              Volumen máximo
            </Text>
            <HistoryRecord
              record={history.stats.personalRecords.maxVolume}
              showTrend={false}
            />
          </Card.Content>
        </Card>
        
        <Card style={styles.recordCard}>
          <Card.Content>
            <Text variant="titleSmall" style={styles.recordTitle}>
              Repeticiones máximas
            </Text>
            <HistoryRecord
              record={history.stats.personalRecords.maxReps}
              showTrend={false}
            />
          </Card.Content>
        </Card>
      </View>
      
      <View style={styles.historySection}>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Historial completo
        </Text>
        
        {history.records.map((record, index) => (
          <HistoryRecord
            key={index}
            record={record}
            previousWeight={history.records[index + 1]?.weight}
          />
        ))}
      </View>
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
  statsCard: {
    margin: 16,
  },
  exerciseName: {
    fontWeight: '700',
    marginBottom: 16,
    textAlign: 'center',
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
  },
  recordsSection: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 12,
  },
  recordCard: {
    marginBottom: 12,
  },
  recordTitle: {
    fontWeight: '600',
    marginBottom: 8,
  },
  historySection: {
    marginHorizontal: 16,
    marginBottom: 32,
  },
});

export default ExerciseHistoryScreen;


