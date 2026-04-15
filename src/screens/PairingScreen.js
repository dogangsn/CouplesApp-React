import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { pairWithPartner, autoPairForTest } from '../services/authService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function PairingScreen({ route, navigation }) {
  const [partnerCode, setPartnerCode] = useState('');
  
  // Directly read the user data passed from Onboarding
  const myUserData = route.params?.myUserData || null;
  const loading = !myUserData;
  const [pairingLoad, setPairingLoad] = useState(false);

  const finishPairing = async () => {
      try {
          await AsyncStorage.setItem('hasPaired', 'true');
          // Navigate to MainTabs root
          navigation.replace('MainTabs');
      } catch(e) {
          console.error("Error saving auth state", e);
      }
  };

  const handlePair = async () => {
    if (partnerCode.length !== 6) {
        Alert.alert("Uyarı", "Lütfen 6 haneli kodu girin.");
        return;
    }
    setPairingLoad(true);
    try {
        const coupleId = await pairWithPartner(myUserData.uid, partnerCode);
        await finishPairing();
    } catch (error) {
        Alert.alert("Eşleşme Hatası", error.message);
    } finally {
        setPairingLoad(false);
    }
  };

  const handleTestPair = async () => {
    setPairingLoad(true);
    try {
        await autoPairForTest(myUserData.uid);
        Alert.alert("Test Modu", "Sanal partner ile eşleşildi. Ana ekrana yönlendiriliyorsunuz.");
        await finishPairing();
    } catch (error) {
        Alert.alert("Hata", "Sanal eşleşme başarısız oldu.");
    } finally {
        setPairingLoad(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <LinearGradient
        colors={[colors.background, '#1a1024']}
        style={StyleSheet.absoluteFillObject}
      />
      
      <TouchableOpacity 
        style={styles.backButton} 
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="chevron-back" size={28} color={colors.textMain} />
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerContainer}>
          <Text style={{color: colors.primary, fontSize: 16, marginBottom: 5}}>Merhaba {myUserData?.profile?.name || ""}!</Text>
          <Ionicons name="key-outline" size={50} color={colors.primary} style={{ marginBottom: 15 }} />
          <Text style={styles.title}>Bağlantı Kur</Text>
          <Text style={styles.subtitle}>
            Özel alanınız için eşinizin kodunu girin.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Eşinizin Kodu</Text>
          <TextInput
            style={styles.input}
            placeholder="Örn: 1A2B3C"
            placeholderTextColor={colors.textMuted + '80'}
            value={partnerCode}
            onChangeText={setPartnerCode}
            autoCapitalize="characters"
            maxLength={6}
          />
          
          <TouchableOpacity 
            style={styles.primaryButton} 
            activeOpacity={0.8}
            onPress={handlePair}
            disabled={pairingLoad || loading}
          >
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientButton}
            >
              {pairingLoad ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>Gerçek Eş Bağlantısı</Text>}
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.dividerContainer}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>BİRİ BİRİM VAR MI?</Text>
          <View style={styles.divider} />
        </View>

        <View style={styles.myCodeContainer}>
          <Text style={styles.myCodeLabel}>Sizin Kodunuz:</Text>
          <TouchableOpacity style={styles.myCodeBox}>
            {loading ? <ActivityIndicator color={colors.primary} /> : <Text style={styles.myCodeText}>{myUserData?.pairCode || "HATA"}</Text>}
            <Ionicons name="copy-outline" size={20} color={colors.secondary} style={{ marginLeft: 10 }} />
          </TouchableOpacity>
        </View>

        <View style={{ marginTop: 40, alignItems: 'center' }}>
           <Text style={{color: colors.textMuted, fontSize: 13, marginBottom: 15, textAlign: 'center'}}>Henüz eşinize uygulamayı indirmediyseniz, tasarımı ve özellikleri görmek için sanal bağlantı kurabilirsiniz.</Text>
           <TouchableOpacity 
              style={styles.testButton}
              onPress={handleTestPair}
              disabled={pairingLoad || loading}
           >
              <Ionicons name="flask-outline" size={18} color={colors.textMuted} style={{ marginRight: 8 }} />
              <Text style={{color: colors.textMuted, fontWeight: 'bold'}}>Sanal Partner ile Test Et</Text>
           </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  backButton: { position: 'absolute', top: 50, left: 20, zIndex: 10, padding: 5 },
  content: { flexGrow: 1, paddingHorizontal: 30, paddingTop: 100, justifyContent: 'center', paddingBottom: 40 },
  headerContainer: { alignItems: 'center', marginBottom: 30 },
  title: { fontSize: 32, fontWeight: 'bold', color: colors.textMain, marginBottom: 10 },
  subtitle: { fontSize: 15, color: colors.textMuted, textAlign: 'center', lineHeight: 22 },
  card: { backgroundColor: colors.surface, borderRadius: 20, padding: 25, elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  cardTitle: { color: colors.textMain, fontSize: 13, fontWeight: '600', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 },
  input: { backgroundColor: 'rgba(0,0,0,0.3)', color: colors.textMain, fontSize: 24, fontWeight: 'bold', borderRadius: 12, paddingVertical: 15, paddingHorizontal: 20, textAlign: 'center', marginBottom: 20, borderWidth: 1, borderColor: 'rgba(255,75,114,0.3)' },
  primaryButton: { borderRadius: 12, overflow: 'hidden' },
  gradientButton: { paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold', letterSpacing: 0.5 },
  dividerContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 30 },
  divider: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
  dividerText: { color: colors.textMuted, marginHorizontal: 15, fontSize: 10, fontWeight: 'bold' },
  myCodeContainer: { alignItems: 'center' },
  myCodeLabel: { color: colors.textMuted, fontSize: 14, marginBottom: 10 },
  myCodeBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(138, 79, 255, 0.1)', paddingVertical: 15, paddingHorizontal: 30, borderRadius: 15, borderWidth: 1, borderColor: 'rgba(138, 79, 255, 0.3)' },
  myCodeText: { color: colors.textMain, fontSize: 28, fontWeight: '900', letterSpacing: 3 },
  testButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.05)' }
});
