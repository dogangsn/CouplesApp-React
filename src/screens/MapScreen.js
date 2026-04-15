import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, Text, Image, ActivityIndicator, TouchableOpacity, ScrollView, Platform } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import * as Battery from 'expo-battery';
import { getCurrentUserAndPartner } from '../services/authService';
import { updateMyLocation, subscribeToPartnerLocation } from '../services/locationService';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

const darkMapStyle = [
  { "elementType": "geometry", "stylers": [{ "color": "#242f3e" }] },
  { "elementType": "labels.text.fill", "stylers": [{ "color": "#746855" }] },
  { "elementType": "labels.text.stroke", "stylers": [{ "color": "#242f3e" }] },
  { "featureType": "administrative.locality", "elementType": "labels.text.fill", "stylers": [{ "color": "#d59563" }] },
  { "featureType": "poi", "elementType": "labels.text.fill", "stylers": [{ "color": "#d59563" }] },
  { "featureType": "poi.park", "elementType": "geometry", "stylers": [{ "color": "#263c3f" }] },
  { "featureType": "poi.park", "elementType": "labels.text.fill", "stylers": [{ "color": "#6b9a76" }] },
  { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#38414e" }] },
  { "featureType": "road", "elementType": "geometry.stroke", "stylers": [{ "color": "#212a37" }] },
  { "featureType": "road", "elementType": "labels.text.fill", "stylers": [{ "color": "#9ca5b3" }] },
  { "featureType": "road.highway", "elementType": "geometry", "stylers": [{ "color": "#746855" }] },
  { "featureType": "road.highway", "elementType": "geometry.stroke", "stylers": [{ "color": "#1f2835" }] },
  { "featureType": "road.highway", "elementType": "labels.text.fill", "stylers": [{ "color": "#f3d19c" }] },
  { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#17263c" }] },
  { "featureType": "water", "elementType": "labels.text.fill", "stylers": [{ "color": "#515c6d" }] },
  { "featureType": "water", "elementType": "labels.text.stroke", "stylers": [{ "color": "#17263c" }] }
];

export default function MapScreen() {
  const mapRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [myLocation, setMyLocation] = useState(null);
  const [partnerLocation, setPartnerLocation] = useState(null);
  const [partnerInfo, setPartnerInfo] = useState(null);
  const [myProfile, setMyProfile] = useState(null);

  // Haritayı merkeze alma
  useEffect(() => {
    if (mapRef.current && myLocation) {
        // Eğer partner null veya aynı yerdeyse sadece oraya zoomla
        const coords = partnerLocation ? [myLocation, partnerLocation] : [myLocation];
        mapRef.current.fitToCoordinates(coords, {
           edgePadding: { top: 100, right: 50, bottom: 250, left: 50 },
           animated: true
        });
    }
  }, [myLocation, partnerLocation]);

  useEffect(() => {
    let locationSubscription;
    let partnerUnsubscribe;

    const setupLiveTracking = async () => {
      try {
        let authData = null;
        let pStatus = 'denied';
        
        try {
           const { status } = await Location.requestForegroundPermissionsAsync();
           pStatus = status;
        } catch(e) {}

        try {
           authData = await getCurrentUserAndPartner();
           if(authData && authData.myProfile) setMyProfile(authData.myProfile);
        } catch(e) {}

        let initialLocation = { coords: { latitude: 41.0082, longitude: 28.9784 } };
        let currentBattery = 1;

        if (pStatus === 'granted') {
          try { currentBattery = await Battery.getBatteryLevelAsync(); } catch(e) {}

          try {
            initialLocation = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced, timeout: 5000 });
          } catch (locErr) {}
        }
        
        // Garanti kendi lokasyonumuz:
        const sureLocationUrl = initialLocation.coords;
        setMyLocation(sureLocationUrl);

        if (authData) {
            try {
              await updateMyLocation(authData.myUid, sureLocationUrl.latitude, sureLocationUrl.longitude, currentBattery);
            } catch(e) {}

            if (pStatus === 'granted') {
                try {
                  locationSubscription = await Location.watchPositionAsync(
                    { accuracy: Location.Accuracy.Balanced, timeInterval: 5000, distanceInterval: 5 },
                    async (loc) => {
                       setMyLocation(loc.coords);
                       let currentBat = 1;
                       try { currentBat = await Battery.getBatteryLevelAsync(); } catch(e) {}
                       await updateMyLocation(authData.myUid, loc.coords.latitude, loc.coords.longitude, currentBat);
                    }
                  );
                } catch (watchErr) {}
            }

            if (!authData.partnerUid || authData.partnerUid.startsWith('bot_')) {
                // Eğer eşleşmemişse VEYA sanal eşle eşleşmişse -> Tasarımı görebilmesi için zorla sahte Eş datası bas
                setTimeout(() => {
                    const offsetLat = sureLocationUrl.latitude + 0.0003;
                    const offsetLng = sureLocationUrl.longitude;
                    
                    setPartnerLocation({ 
                        latitude: offsetLat, 
                        longitude: offsetLng 
                    });
                    setPartnerInfo({ name: "Sanal Eş", batteryLevel: 100, gender: "Kadın" });
                }, 1000);
            } else {
                // Gerçek eşiyse
                partnerUnsubscribe = subscribeToPartnerLocation(authData.partnerUid, (locData, profData) => {
                    if (locData) {
                      setPartnerLocation({ latitude: locData.latitude, longitude: locData.longitude });
                      setPartnerInfo({ ...locData, ...profData });
                    } else {
                      setPartnerLocation({ 
                        latitude: sureLocationUrl.latitude + 0.0003, 
                        longitude: sureLocationUrl.longitude 
                      });
                      setPartnerInfo({ name: profData?.name || "Eşiniz", batteryLevel: 0 });
                    }
                });
            }
        }
      } catch (error) {
      } finally {
         setLoading(false);
      }
    };

    setupLiveTracking();

    return () => {
      if (locationSubscription) locationSubscription.remove();
      if (partnerUnsubscribe) partnerUnsubscribe();
    };
  }, []);

  if (loading) {
     return (
       <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color={colors.primary} />
       </View>
     )
  }

  const initialRegion = myLocation ? {
    latitude: myLocation.latitude,
    longitude: myLocation.longitude,
    latitudeDelta: 0.005,
    longitudeDelta: 0.005,
  } : {
    latitude: 41.0082, longitude: 28.9784, latitudeDelta: 0.01, longitudeDelta: 0.01
  };

  const getAnimalEmoji = (gender) => {
    if (gender === 'Erkek') return '🦁';
    if (gender === 'Kadın') return '🐼';
    return '🐼'; 
  };

  const myEmoji = myProfile ? getAnimalEmoji(myProfile.gender) : '🦁';
  const partnerEmoji = partnerInfo ? getAnimalEmoji(partnerInfo.gender) : '🐼';

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        customMapStyle={darkMapStyle}
        initialRegion={initialRegion}
        showsUserLocation={false} 
      >
        {myLocation && (
           <Marker coordinate={myLocation}>
             {/* Kırpılmayı önlemek için devasa görünmez dış kutu */}
             <View style={{ width: 160, height: 120, justifyContent: 'center', alignItems: 'center' }}>
               
               {/* Uçan Kalpler */}
               <View style={styles.heartsContainer}>
                 <Ionicons name="heart" size={24} color="#FF6B93" style={{ transform: [{ rotate: '-15deg' }], marginRight: 5 }} />
                 <Ionicons name="heart" size={28} color="#FF6B93" style={{ transform: [{ rotate: '10deg' }], marginTop: -5 }} />
               </View>

               {/* Mor Hap (Pill) Kutusu */}
               <View style={styles.pillBox}>
                 <View style={styles.avatarCircleLeft}>
                    <Text style={styles.animalIcon}>{myEmoji}</Text>
                 </View>
                 <View style={styles.avatarCircleRight}>
                    <Text style={styles.animalIcon}>{partnerEmoji}</Text>
                 </View>
               </View>

               {/* Alt Üçgen Kuyruk */}
               <View style={styles.pillTail} />

             </View>
           </Marker>
        )}
      </MapView>

      <View style={styles.topRightIcons}>
        <TouchableOpacity style={styles.iconCircleRound}>
           <FontAwesome5 name="location-arrow" size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.bottomSheet}>
        <View style={styles.handleBar} />
        
        <View style={styles.infoCard}>
           <View style={styles.infoRow}>
              <View style={styles.infoAvatarContainer}>
                 <View style={[styles.infoAvatar, {justifyContent: 'center', alignItems: 'center', backgroundColor: '#1E1228'}]}>
                     <Text style={{fontSize: 26, lineHeight: 30, textAlign: 'center', textAlignVertical: 'center', includeFontPadding: false}}>{partnerEmoji}</Text>
                 </View>
                 <View style={styles.onlineDot} />
              </View>
              <View style={styles.infoTextContainer}>
                 <Text style={styles.infoName}>{partnerInfo?.name || "Eşiniz"}</Text>
                 <Text style={styles.infoDetails}>Şu an çevrimiçi ve size çok yakın.</Text>
              </View>
           </View>

           <View style={styles.deviceStatusWrapper}>
              <View style={styles.deviceBox}>
                 <Ionicons name="battery-full" size={20} color="#4cd137" />
                 <Text style={styles.deviceBoxText}>%{partnerInfo?.batteryLevel || "?"}</Text>
              </View>
              <View style={styles.deviceBox}>
                 <Ionicons name="walk" size={20} color={colors.primary} />
                 <Text style={styles.deviceBoxText}>Birlikte</Text>
              </View>
           </View>
        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  map: { width: '100%', height: '100%' },
  
  // -- YENİ BİRLEŞİK HAP STİLLERİ GÖRSELDEKİ GİBİ --
  heartsContainer: {
    flexDirection: 'row',
    position: 'absolute',
    top: 5, // Yukarı doğru taşsın
    zIndex: 10,
  },
  pillBox: {
    flexDirection: 'row',
    backgroundColor: '#b395ff', 
    padding: 5,
    borderRadius: 40,
    alignItems: 'center',
    marginTop: 20 // Kalplere yer açmak için
  },
  avatarCircleLeft: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f9d689', // Görseldeki sarımtırak arka plan
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 2
  },
  avatarCircleRight: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ffffff', // Görseldeki beyaz arka plan
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 2
  },
  animalIcon: {
    fontSize: 32,
    lineHeight: 36,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
    marginTop: Platform.OS === 'android' ? 2 : 0, 
  },
  pillTail: {
    width: 20,
    height: 20,
    backgroundColor: '#b395ff',
    transform: [{ rotate: '45deg' }],
    marginTop: -10, // Hapın içine saklanıp sadece alt ucu üçgen gibi çıkacak
    borderBottomRightRadius: 4 // Üçgenin sivri ucunu minik yumuşat
  },
  // ------------------------------------------------

  topRightIcons: {
    position: 'absolute',
    top: 60,
    right: 20,
    alignItems: 'center'
  },
  iconCircleRound: {
    width: 50,
    height: 50,
    backgroundColor: '#1E1228',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 5
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 70, // Alt menu ustunde kalir
    left: 0,
    right: 0,
    backgroundColor: '#1a1024',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    height: 220, // Kisa, sade panel
    paddingHorizontal: 25,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    zIndex: 999
  },
  handleBar: {
    width: 45,
    height: 5,
    backgroundColor: '#444',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 20
  },
  infoCard: {
    backgroundColor: '#2A1A38',
    borderRadius: 20,
    padding: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15
  },
  infoAvatarContainer: {
    position: 'relative',
    marginRight: 15
  },
  infoAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#AF7DFF'
  },
  onlineDot: {
    width: 14,
    height: 14,
    backgroundColor: '#4cd137',
    borderRadius: 7,
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
    borderColor: '#2A1A38'
  },
  infoTextContainer: {
    flex: 1
  },
  infoName: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5
  },
  infoDetails: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13
  },
  deviceStatusWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  deviceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12
  },
  deviceBoxText: {
    color: '#FFF',
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600'
  }
});
