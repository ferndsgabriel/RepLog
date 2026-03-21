import { FontAwesome5, MaterialCommunityIcons } from '@expo/vector-icons';
import Feather from '@expo/vector-icons/Feather';
import { Redirect, Tabs } from 'expo-router';
import { useCallback, useContext } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AuthContext } from '../../context/authContext';
import { useThemeColor } from '../../hooks/use-theme-color';


export default function TabsLayout() {
  const { isAuthenticated } = useContext(AuthContext);
  const main = useThemeColor({}, 'main');
  const backgroundColor = useThemeColor({}, 'backgroundCard');

  const tabBarRenderer = useCallback((props: any) => {
    const { state, navigation } = props;
    
    return (
      <View style={styles.tabBarContainer}>
        <View style={[styles.tabBar, { backgroundColor }]}>
          {state.routes.map((route: any, index: number) => {
            const isFocused = state.index === index;
            const color = isFocused ? main : '#999';
            
            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              
              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };
            
            let icon;
            if (route.name === 'profile') {
              icon = <Feather name="user" size={24} color={color} />;
            } else if (route.name === 'home') {
              icon = <MaterialCommunityIcons name="fire" size={28} color={color} />;
            } else if (route.name === 'workouts') {
              icon = <FontAwesome5 name="dumbbell" size={22} color={color} />;
            }
            
            let label;
            if (route.name === 'home') label = 'Calorias';
            else if (route.name === 'profile') label = 'Perfil';
            else if (route.name === 'workouts') label = 'Exercício';
            
            return (
              <TouchableOpacity
                key={route.key}
                onPress={onPress}
                style={styles.tabBarItem}
                activeOpacity={0.7}
              >
                <View style={styles.iconContainer}>
                  {icon}
                </View>
                <Text style={[styles.tabBarLabel, { color }]}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  }, [main, backgroundColor]);

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: 'none' },
      }}
      tabBar={tabBarRenderer}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="workouts" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  tabBar: {
    width: '85%',
    height: 70,
    backgroundColor: '#ffffff',
    borderRadius: 35,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 5,
          boxShadow: [
          {
              offsetX: 0,
              offsetY: 2,
              blurRadius: 5.46,
              spreadDistance: 0,
              color: 'rgba(0, 0, 0, 0.1)',
          },
      ],
      elevation:4,
  },
  tabBarItem: {
    flex: 1,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 8,
  },
  iconContainer: {
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 2,
  },
});