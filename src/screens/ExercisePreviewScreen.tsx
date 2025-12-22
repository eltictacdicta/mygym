import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, Dimensions, TouchableOpacity, Alert } from 'react-native';
import { Text, Button, Chip, IconButton } from 'react-native-paper';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { Exercise } from '../types';
import { useExercises } from '../hooks';

const { width: screenWidth } = Dimensions.get('window');

type ExercisePreviewRouteProp = RouteProp<{ ExercisePreview: { exercise: Exercise } }, 'ExercisePreview'>;

const ExercisePreviewScreen: React.FC = () => {
  const route = useRoute<ExercisePreviewRouteProp>();
  const navigation = useNavigation();
  const { saveExercise, isExerciseSaved } = useExercises();
  const { exercise } = route.params;
  
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  // Verificar si ya está guardado
  React.useEffect(() => {
    const checkSaved = async () => {
      const saved = await isExerciseSaved(exercise.exerciseId);
      setIsSaved(saved);
    };
    checkSaved();
  }, [exercise.exerciseId]);

  const images = exercise.images && exercise.images.length > 0 
    ? exercise.images 
    : exercise.imageUrl 
      ? [exercise.imageUrl] 
      : [];

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
  };

  const handleSave = async () => {
    if (isSaved) return;
    
    setSaving(true);
    try {
      await saveExercise(exercise);
      setIsSaved(true);
      Alert.alert('Éxito', `"${exercise.name}" guardado en tu biblioteca`);
    } catch (err) {
      Alert.alert('Error', 'No se pudo guardar el ejercicio');
    } finally {
      setSaving(false);
    }
  };

  const getLevelLabel = (level: string) => {
    switch (level) {
      case 'beginner': return '🟢 Principiante';
      case 'intermediate': return '🟡 Intermedio';
      case 'expert': return '🔴 Experto';
      default: return level;
    }
  };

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
        {exercise.level && (
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>{getLevelLabel(exercise.level)}</Text>
          </View>
        )}
        
        {/* Músculos principales */}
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
        
        {/* Músculos secundarios */}
        {exercise.secondaryMuscles && exercise.secondaryMuscles.length > 0 && (
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Músculos secundarios
            </Text>
            <View style={styles.chipsContainer}>
              {exercise.secondaryMuscles.map((muscle, index) => (
                <Chip key={index} style={styles.chipSecondary}>
                  {muscle}
                </Chip>
              ))}
            </View>
          </View>
        )}

        {/* Equipamiento */}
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
        
        {/* Instrucciones */}
        {exercise.instructions && exercise.instructions.length > 0 && (
          <View style={styles.section}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Instrucciones
            </Text>
            {exercise.instructions.map((instruction, index) => (
              <View key={index} style={styles.instructionItem}>
                <View style={styles.instructionNumber}>
                  <Text style={styles.instructionNumberText}>{index + 1}</Text>
                </View>
                <Text variant="bodyMedium" style={styles.instructionText}>
                  {instruction}
                </Text>
              </View>
            ))}
          </View>
        )}
        
        {/* Botón de guardar */}
        <Button
          mode={isSaved ? 'outlined' : 'contained'}
          onPress={handleSave}
          disabled={isSaved || saving}
          loading={saving}
          style={styles.saveButton}
          icon={isSaved ? 'check' : 'content-save'}
        >
          {isSaved ? 'Guardado en biblioteca' : 'Guardar ejercicio'}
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
  imageGallery: {
    width: '100%',
    height: 300,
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
    marginBottom: 20,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: '#e8e0ff',
  },
  chipSecondary: {
    marginRight: 8,
    marginBottom: 8,
    backgroundColor: '#f0f0f0',
  },
  instructionItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  instructionNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#6200ee',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  instructionNumberText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  instructionText: {
    flex: 1,
    lineHeight: 22,
  },
  saveButton: {
    marginTop: 16,
    marginBottom: 32,
    paddingVertical: 8,
  },
});

export default ExercisePreviewScreen;




