import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

// Bu dosya sadece WEB tarayıcısında çalıştırıldığında hata vermemesi için oluşturulmuştur.
// react-native-maps kütüphanesi Native (Mobil) ortamlar içindir.

export default function MapScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Harita Özelliği Mobil İçindir 📱</Text>
      <Text style={styles.desc}>
        Canlı konum (GPS) ve Google Haritalar altyapısı web tarayıcısında (Burada) çalışmaz. Lütfen uygulamanızı telefonunuza Expo Go indirerek test edin.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30
  },
  title: {
    color: colors.textMain,
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center'
  },
  desc: {
    color: colors.textMuted,
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24
  }
});
