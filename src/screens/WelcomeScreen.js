import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function WelcomeScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 1000,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true,
      })
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.background, '#2a1428', colors.background]}
        style={StyleSheet.absoluteFillObject}
      />
      
      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.iconContainer}>
          <Ionicons name="heart-half" size={64} color={colors.primary} />
          <Ionicons name="heart-half-outline" size={64} color={colors.secondary} style={{ position: 'absolute', left: 32 }}/>
        </View>

        <Text style={styles.title}>TwinHeart</Text>
        <Text style={styles.subtitle}>Eşinizle aranızdaki özel ve sonsuz bağ. Her an, her saniye birlikte.</Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.primaryButton} 
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Onboarding')}
          >
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientButton}
            >
              <Text style={styles.buttonText}>Aşkı Başlat</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryButton} 
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Onboarding')}
          >
            <Text style={styles.secondaryButtonText}>Zaten Eşleştim</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30 },
  iconContainer: { flexDirection: 'row', marginBottom: 20, width: 90, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 42, fontWeight: '800', color: colors.textMain, marginBottom: 10, letterSpacing: 1 },
  subtitle: { fontSize: 16, color: colors.textMuted, textAlign: 'center', marginBottom: 60, lineHeight: 24 },
  buttonContainer: { width: '100%', gap: 15 },
  primaryButton: { width: '100%', borderRadius: 30, overflow: 'hidden', elevation: 5, shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  gradientButton: { paddingVertical: 18, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold', letterSpacing: 0.5 },
  secondaryButton: { width: '100%', paddingVertical: 18, alignItems: 'center', justifyContent: 'center', borderRadius: 30, borderWidth: 1, borderColor: colors.textMuted + '40' },
  secondaryButtonText: { color: colors.textMain, fontSize: 16, fontWeight: '600' }
});
