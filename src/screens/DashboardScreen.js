import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';

export default function DashboardScreen({ navigation }) {
  // Fake Data
  const partnerName = "Ayşe";
  const daysTogether = 1240;
  const partnerLocation = "Beşiktaş, İstanbul (5 dk önce)";
  const upcomingEvent = "Sinema Gecesi 🍿";
  const upcomingEventTime = "Yarın, 20:00";

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.background, '#1a1024']}
        style={StyleSheet.absoluteFillObject}
      />
      
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeText}>Sonsuz Alanınıza</Text>
            <Text style={styles.titleText}>Hoş Geldiniz 💖</Text>
          </View>
          <TouchableOpacity style={styles.profileButton}>
            <Image 
              source={{ uri: 'https://i.pravatar.cc/100?img=5' }} 
              style={styles.profileImage}
            />
          </TouchableOpacity>
        </View>

        {/* Hero Widget: Timeline */}
        <View style={styles.heroWidget}>
          <LinearGradient colors={['rgba(255,75,114,0.8)', 'rgba(138,79,255,0.8)']} style={StyleSheet.absoluteFillObject} start={{x:0, y:0}} end={{x:1, y:1}} />
          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>Birlikte Geçen Süre</Text>
            <View style={styles.daysContainer}>
              <Text style={styles.daysText}>{daysTogether}</Text>
              <Text style={styles.daysLabel}> GÜN</Text>
            </View>
            <Text style={styles.heroSubtitle}>ve hala ilk günkü gibi...</Text>
          </View>
          <Ionicons name="heart" size={60} color="rgba(255,255,255,0.2)" style={styles.heroBgIcon} />
        </View>

        {/* Upcoming Event Widget */}
        <TouchableOpacity style={styles.eventWidget} activeOpacity={0.8}>
          <LinearGradient colors={['rgba(255,200,80,0.1)', 'rgba(0,0,0,0)']} style={StyleSheet.absoluteFillObject} />
          <View style={styles.eventIconContainer}>
            <Ionicons name="calendar" size={24} color="#FFC850" />
          </View>
          <View style={styles.eventInfo}>
            <Text style={styles.eventLabel}>Yaklaşan Plan</Text>
            <Text style={styles.eventName}>{upcomingEvent}</Text>
          </View>
          <View style={styles.eventTimeContainer}>
            <Text style={styles.eventTime}>{upcomingEventTime}</Text>
          </View>
        </TouchableOpacity>

        {/* Feature Cards Grid */}
        <View style={styles.grid}>
          {/* Card 1: Canlı Konum */}
          <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={() => navigation.navigate('MapTab')}>
            <LinearGradient colors={['rgba(255,75,114,0.1)', 'rgba(0,0,0,0)']} style={StyleSheet.absoluteFillObject} />
            <Ionicons name="location" size={32} color={colors.primary} style={styles.cardIcon} />
            <Text style={styles.cardTitle}>Nerede?</Text>
            <Text style={styles.cardDesc} numberOfLines={2}>{partnerName} şu an {partnerLocation}</Text>
          </TouchableOpacity>

          {/* Card 2: Ortak Galeri */}
          <TouchableOpacity style={styles.card} activeOpacity={0.8}>
            <LinearGradient colors={['rgba(138,79,255,0.1)', 'rgba(0,0,0,0)']} style={StyleSheet.absoluteFillObject} />
            <Ionicons name="images" size={32} color={colors.secondary} style={styles.cardIcon} />
            <Text style={styles.cardTitle}>Anılarımız</Text>
            <Text style={styles.cardDesc}>Bu hafta 3 yeni fotoğraf eklendi 📸</Text>
          </TouchableOpacity>

          {/* Card 3: Görev & İstekler */}
          <TouchableOpacity style={styles.card} activeOpacity={0.8}>
            <LinearGradient colors={['rgba(255,200,80,0.1)', 'rgba(0,0,0,0)']} style={StyleSheet.absoluteFillObject} />
            <Ionicons name="checkmark-circle" size={32} color="#FFC850" style={styles.cardIcon} />
            <Text style={styles.cardTitle}>Market & İstek</Text>
            <Text style={styles.cardDesc}>2 alınacak, 1 yeni sürpriz isteği var.</Text>
          </TouchableOpacity>

          {/* Card 4: Anlık Dürtme */}
          <TouchableOpacity style={styles.card} activeOpacity={0.8}>
            <LinearGradient colors={['rgba(255,75,114,0.2)', 'rgba(0,0,0,0)']} style={StyleSheet.absoluteFillObject} />
            <Ionicons name="heart-circle" size={32} color={colors.primary} style={styles.cardIcon} />
            <Text style={styles.cardTitle}>Aşk Sinyali</Text>
            <Text style={styles.cardDesc}>Kalbi gönder ve ekranını sevgiyle doldur!</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 25, paddingTop: 60, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  welcomeText: { color: colors.textMuted, fontSize: 16, marginBottom: 5 },
  titleText: { color: colors.textMain, fontSize: 26, fontWeight: 'bold' },
  profileButton: { 
    width: 50, 
    height: 50, 
    borderRadius: 25, 
    borderWidth: 2, 
    borderColor: colors.primary,
    overflow: 'hidden'
  },
  profileImage: { width: '100%', height: '100%' },
  
  heroWidget: {
    borderRadius: 25,
    overflow: 'hidden',
    padding: 25,
    marginBottom: 20,
    backgroundColor: colors.surface,
    position: 'relative'
  },
  heroContent: { zIndex: 2 },
  heroTitle: { color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  daysContainer: { flexDirection: 'row', alignItems: 'baseline', marginVertical: 10 },
  daysText: { color: '#fff', fontSize: 48, fontWeight: 'bold' },
  daysLabel: { color: '#fff', fontSize: 16, fontWeight: '600' },
  heroSubtitle: { color: 'rgba(255,255,255,0.9)', fontSize: 14, fontStyle: 'italic' },
  heroBgIcon: { position: 'absolute', right: -10, bottom: -10, transform: [{ rotate: '-15deg' }] },

  eventWidget: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 15,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
    overflow: 'hidden'
  },
  eventIconContainer: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: 'rgba(255,200,80,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15
  },
  eventInfo: { flex: 1 },
  eventLabel: { color: colors.textMuted, fontSize: 12, marginBottom: 4 },
  eventName: { color: colors.textMain, fontSize: 16, fontWeight: 'bold' },
  eventTimeContainer: { paddingLeft: 10 },
  eventTime: { color: '#FFC850', fontSize: 12, fontWeight: 'bold' },

  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { 
    width: '47%', 
    backgroundColor: colors.surface, 
    borderRadius: 20, 
    padding: 20, 
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
    overflow: 'hidden'
  },
  cardIcon: { marginBottom: 15 },
  cardTitle: { color: colors.textMain, fontSize: 16, fontWeight: 'bold', marginBottom: 8 },
  cardDesc: { color: colors.textMuted, fontSize: 12, lineHeight: 18 }
});
