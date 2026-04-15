import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';

import DashboardScreen from '../screens/DashboardScreen';
import MapScreen from '../screens/MapScreen';

const Tab = createBottomTabNavigator();

// Placeholder screens for Gallery and Profile
const PlaceholderScreen = ({ title }) => (
  <View style={styles.placeholderContainer}>
    <Text style={styles.placeholderText}>{title} Yakında Burada!</Text>
  </View>
);

const CustomTabBarButton = ({ children, onPress }) => (
  <TouchableOpacity
    style={{
      top: -20,
      justifyContent: 'center',
      alignItems: 'center',
    }}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <LinearGradient
      colors={['#FF9DF2', '#af7dff']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: 65,
        height: 65,
        borderRadius: 32.5,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: 'rgba(175, 125, 255, 0.6)',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 10,
        elevation: 10,
      }}
    >
      <Ionicons name="heart" size={32} color="#fff" />
    </LinearGradient>
  </TouchableOpacity>
);

export default function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="MapTab"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarIcon: ({ focused, color, size }) => {
          if (route.name === 'DashboardTab') {
             return <Ionicons name={focused ? "home" : "home-outline"} size={26} color={color} />;
          } else if (route.name === 'MapTab') {
             return <Ionicons name={focused ? "location" : "location-outline"} size={26} color={color} />;
          } else if (route.name === 'ChatTab') {
             return <Ionicons name={focused ? "chatbubble" : "chatbubble-outline"} size={25} color={color} />;
          } else if (route.name === 'ProfileTab') {
             return <Ionicons name={focused ? "people" : "people-outline"} size={26} color={color} />;
          }
        },
        tabBarActiveTintColor: colors.primary, // #ff4b72 gibi
        tabBarInactiveTintColor: 'rgba(255,255,255,0.4)',
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: '#1E1228',
          borderTopColor: 'rgba(255,255,255,0.05)',
          borderTopWidth: 1,
          height: 70,
          borderTopLeftRadius: 25,
          borderTopRightRadius: 25,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.3,
          shadowRadius: 10,
          elevation: 10,
        }
      })}
    >
      <Tab.Screen 
        name="DashboardTab" 
        component={DashboardScreen} 
      />
      <Tab.Screen 
        name="MapTab" 
        component={MapScreen} 
      />
      <Tab.Screen 
        name="ShareBtnTab" 
        children={() => null} 
        options={{
            tabBarButton: (props) => (
               <CustomTabBarButton {...props} />
            )
        }}
      />
      <Tab.Screen 
        name="ChatTab" 
        children={() => <PlaceholderScreen title="Mesajlar" />} 
      />
      <Tab.Screen 
        name="ProfileTab" 
        children={() => <PlaceholderScreen title="Grup/Profil" />} 
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  placeholderContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5', // Açık tema arkaplanı
    justifyContent: 'center',
    alignItems: 'center'
  },
  placeholderText: {
    color: '#333',
    fontSize: 20,
    fontWeight: 'bold'
  }
});
