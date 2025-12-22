import React from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Text, IconButton, Chip } from 'react-native-paper';
import { ExerciseSet } from '../types';

interface ExerciseSetInputProps {
  set: ExerciseSet;
  onChange: (set: ExerciseSet) => void;
  onRemove?: () => void;
  recommendation?: {
    weight: number;
    reps: number;
  };
}

const ExerciseSetInput: React.FC<ExerciseSetInputProps> = ({
  set,
  onChange,
  onRemove,
  recommendation,
}) => {
  const handleWeightChange = (value: string) => {
    const weight = parseFloat(value) || 0;
    onChange({ ...set, weight });
  };

  const handleRepsChange = (value: string) => {
    const reps = parseInt(value, 10) || 0;
    onChange({ ...set, reps });
  };

  const toggleCompleted = () => {
    onChange({ ...set, completed: !set.completed });
  };

  const applyRecommendation = () => {
    if (recommendation) {
      onChange({
        ...set,
        weight: recommendation.weight,
        reps: recommendation.reps,
      });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.setNumber}>
        <Text variant="bodyLarge" style={styles.setNumberText}>
          {set.setNumber}
        </Text>
      </View>
      
      <View style={styles.inputs}>
        <View style={styles.inputContainer}>
          <TextInput
            label="Peso (kg)"
            value={set.weight > 0 ? set.weight.toString() : ''}
            onChangeText={handleWeightChange}
            keyboardType="decimal-pad"
            mode="outlined"
            dense
            style={styles.input}
            contentStyle={styles.inputContent}
          />
        </View>
        
        <View style={styles.inputContainer}>
          <TextInput
            label="Reps"
            value={set.reps > 0 ? set.reps.toString() : ''}
            onChangeText={handleRepsChange}
            keyboardType="number-pad"
            mode="outlined"
            dense
            style={styles.input}
          />
        </View>
      </View>
      
      <View style={styles.actions}>
        <IconButton
          icon={set.completed ? 'check-circle' : 'checkbox-blank-circle-outline'}
          size={24}
          iconColor={set.completed ? '#4caf50' : '#999'}
          onPress={toggleCompleted}
        />
        {onRemove && (
          <IconButton
            icon="close"
            size={20}
            onPress={onRemove}
          />
        )}
      </View>
      
      {recommendation && set.setNumber === 1 && (
        <View style={styles.recommendation}>
          <Chip
            icon="lightbulb-outline"
            onPress={applyRecommendation}
            style={styles.recommendationChip}
            compact
          >
            Última vez: {recommendation.weight}kg x {recommendation.reps}
          </Chip>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  setNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  setNumberText: {
    fontWeight: '600',
  },
  inputs: {
    flexDirection: 'row',
    flex: 1,
  },
  inputContainer: {
    flex: 1,
    marginHorizontal: 4,
    minWidth: 80,
  },
  input: {
    backgroundColor: 'white',
    fontSize: 14,
  },
  inputContent: {
    paddingHorizontal: 8,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recommendation: {
    width: '100%',
    marginTop: 4,
    paddingLeft: 48,
  },
  recommendationChip: {
    backgroundColor: '#fff3e0',
  },
});

export default ExerciseSetInput;


