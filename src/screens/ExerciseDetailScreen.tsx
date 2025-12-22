import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity, Dimensions, Alert } from 'react-native';
import { Text, Button, Chip, ActivityIndicator, IconButton } from 'react-native-paper';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { RootStackParamList, LocalExercise } from '../types';
import { useExercises } from '../hooks';

const { width: screenWidth } = Dimensions.get('window');
type ExerciseDetailRouteProp = RouteProp<RootStackParamList, 'ExerciseDetail'>;

const ExerciseDetailScreen: React.FC = () => {
  const route = useRoute<ExerciseDetailRouteProp>();
  const navigation = useNavigation();
  const { getExerciseById, canDeleteExercise, deleteExerciseWithValidation } = useExercises();
  const [exercise, setExercise] = useState<LocalExercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [canDelete, setCanDelete] = useState<boolean>(false);
  const [deleteReason, setDeleteReason] = useState<string | undefined>();
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadExercise = async () => {
      const ex = await getExerciseById(route.params.exerciseId);
      setExercise(ex);
      setLoading(false);
      
      // Verificar si se puede eliminar
      const deleteCheck = await canDeleteExercise(route.params.exerciseId);
      setCanDelete(deleteCheck.canDelete);
      setDeleteReason(deleteCheck.reason);
    };
    
    loadExercise();
  }, [route.params.exerciseId]);

  const images = exercise?.images && exercise.images.length > 0 
    ? exercise.images 
    : exercise?.imageUrl 
      ? [exercise.imageUrl] 
      : [];

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
  };

  const getLevelLabel = (level?: string) => {
    switch (level) {
      case 'beginner': return '🟢 Principiante';
      case 'intermediate': return '🟡 Intermedio';
      case 'expert': return '🔴 Experto';
      default: return null;
    }
  };

  const handleViewHistory = () => {
    navigation.navigate('ExerciseHistory', { exerciseId: route.params.exerciseId });
  };

  const handleDeleteExercise = () => {
    if (!canDelete) {
      Alert.alert(
        'No se puede eliminar',
        deleteReason || 'Este ejercicio no puede ser eliminado.',
        [{ text: 'Entendido' }]
      );
      return;
    }

    Alert.alert(
      'Eliminar ejercicio',
      `¿Estás seguro de que quieres eliminar "${exercise?.name}"? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            const result = await deleteExerciseWithValidation(route.params.exerciseId);
            setDeleting(false);
            
            if (result.success) {
              Alert.alert('Éxito', result.message);
              navigation.goBack();
            } else {
              Alert.alert('Error', result.message);
            }
          },
        },
      ]
    );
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
      {/* Galería de imágenes */}
      {images.length > 0 && (
        <View style={styles.imageGallery}>
          <Image
            source={{ uri: images[currentImageIndex] }}
            style={styles.image}
            resizeMode="contain"
          />
          
          {images.length > 1 && (
            <>
              <TouchableOpacity 
                style={[styles.navButton, styles.navButtonLeft]} 
                onPress={handlePrevImage}
              >
                <IconButton icon="chevron-left" size={30} iconColor="#fff" />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.navButton, styles.navButtonRight]} 
                onPress={handleNextImage}
              >
                <IconButton icon="chevron-right" size={30} iconColor="#fff" />
              </TouchableOpacity>
              
              <View style={styles.imageCounter}>
                <Text style={styles.imageCounterText}>
                  {currentImageIndex + 1} / {images.length}
                </Text>
              </View>
            </>
          )}
        </View>
      )}

      {/* Indicadores de imagen */}
      {images.length > 1 && (
        <View style={styles.dotsContainer}>
          {images.map((_, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.dot,
                index === currentImageIndex && styles.dotActive,
              ]}
              onPress={() => setCurrentImageIndex(index)}
            />
          ))}
        </View>
      )}
      
      <View style={styles.content}>
        <Text variant="headlineMedium" style={styles.title}>
          {exercise.name}
        </Text>

        {/* Nivel de dificultad */}
        {exercise.level && getLevelLabel(exercise.level) && (
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>{getLevelLabel(exercise.level)}</Text>
          </View>
        )}
        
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

        <Button
          mode="outlined"
          onPress={handleDeleteExercise}
          style={styles.deleteButton}
          icon="delete"
          loading={deleting}
          disabled={deleting}
          textColor={canDelete ? '#c62828' : '#999'}
        >
          {canDelete ? 'Eliminar ejercicio' : 'No se puede eliminar'}
        </Button>
        
        {!canDelete && deleteReason && (
          <Text variant="bodySmall" style={styles.deleteReasonText}>
            {deleteReason}
          </Text>
        )}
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
  imageGallery: {
    width: '100%',
    height: 280,
    backgroundColor: '#f0f0f0',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  navButton: {
    position: 'absolute',
    top: '50%',
    marginTop: -25,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 25,
  },
  navButtonLeft: {
    left: 8,
  },
  navButtonRight: {
    right: 8,
  },
  imageCounter: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  imageCounterText: {
    color: '#fff',
    fontSize: 12,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ccc',
    marginHorizontal: 4,
  },
  dotActive: {
    backgroundColor: '#6200ee',
    width: 12,
  },
  content: {
    padding: 16,
  },
  title: {
    fontWeight: '700',
    marginBottom: 8,
  },
  levelBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 16,
  },
  levelText: {
    fontSize: 14,
    fontWeight: '500',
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
    marginBottom: 16,
  },
  deleteButton: {
    marginBottom: 8,
    borderColor: '#c62828',
  },
  deleteReasonText: {
    color: '#999',
    textAlign: 'center',
    marginBottom: 32,
    fontStyle: 'italic',
  },
});

export default ExerciseDetailScreen;


