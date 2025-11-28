import React from 'react';
import { View, StyleSheet } from 'react-native';
import { List, Text, Chip } from 'react-native-paper';
import { ExerciseRecord } from '../types';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

interface HistoryRecordProps {
  record: ExerciseRecord;
  onPress?: () => void;
  showTrend?: boolean;
  previousWeight?: number;
}

const HistoryRecord: React.FC<HistoryRecordProps> = ({
  record,
  onPress,
  showTrend = true,
  previousWeight,
}) => {
  const formattedDate = format(parseISO(record.date), 'dd MMM yyyy', { locale: es });
  
  const trend = previousWeight && showTrend
    ? record.weight > previousWeight
      ? 'up'
      : record.weight < previousWeight
      ? 'down'
      : 'equal'
    : null;

  const trendIcon = trend === 'up' ? 'trending-up' : trend === 'down' ? 'trending-down' : 'minus';
  const trendColor = trend === 'up' ? '#4caf50' : trend === 'down' ? '#f44336' : '#999';

  return (
    <List.Item
      title={formattedDate}
      description={`${record.sets} sets • Volumen: ${record.volume.toFixed(0)} kg`}
      onPress={onPress}
      left={(props) => (
        <View style={styles.leftContainer}>
          <Text variant="titleLarge" style={styles.weight}>
            {record.weight}
          </Text>
          <Text variant="bodySmall" style={styles.unit}>
            kg
          </Text>
        </View>
      )}
      right={(props) => (
        <View style={styles.rightContainer}>
          <Chip icon="repeat" style={styles.chip} compact>
            {record.reps} reps
          </Chip>
          {trend && (
            <List.Icon {...props} icon={trendIcon} color={trendColor} />
          )}
        </View>
      )}
      style={styles.item}
    />
  );
};

const styles = StyleSheet.create({
  item: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  leftContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    minWidth: 60,
    paddingLeft: 8,
  },
  weight: {
    fontWeight: '700',
    color: '#6200ee',
  },
  unit: {
    marginLeft: 2,
    color: '#666',
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chip: {
    height: 24,
    marginRight: 4,
  },
});

export default HistoryRecord;


