import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { Platform, Dimensions } from 'react-native';
import SplashScreen from './src/screens/SplashScreen';
import HomeScreen from './src/screens/HomeScreen';
import AnalyticsScreen from './src/screens/AnalyticsScreen';
import PlanwiseScreen from './src/screens/PlanwiseScreen';
import ExpanderScreen from './src/screens/ExpanderScreen';
import LoginScreen from './src/components/LoginScreen';
import SignUpScreen from './src/components/SignUpScreen';
import MultipleBusinessScreen from './src/screens/MultipleBusinessScreen';
import PersonalAgentScreen from './src/screens/PersonalAgentScreen';
import { AuthProvider } from './AuthContext';

function PlaceholderScreen() {
  return <></>;
}

const Tab = createBottomTabNavigator();
function MainTab() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#7B6CF6',
        tabBarInactiveTintColor: '#888',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 0.5,
          borderTopColor: '#eee',
          height: 76,
          paddingBottom: 16,
          paddingTop: 8,
        },
        tabBarIcon: ({ color, size, focused }) => {
          let iconName = 'circle';
          let iconSize = 26;
          let iconStyle = {};
          if (route.name === 'Home') iconName = 'home';
          else if (route.name === 'Growth') iconName = 'trending-up';
          else if (route.name === 'Expander') {
            iconName = 'codepen';
          }
          else if (route.name === 'Planwise') iconName = 'credit-card';
          else if (route.name === 'PersonalAgent') iconName = 'mic';
          return <Feather name={iconName} size={iconSize} color={color} style={iconStyle} />;
        },
        tabBarShowLabel: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Growth" component={AnalyticsScreen} />
      <Tab.Screen name="PersonalAgent" component={PersonalAgentScreen} />
      <Tab.Screen name="Planwise" component={PlanwiseScreen} />
      <Tab.Screen name="Expander" component={ExpanderScreen} />
    </Tab.Navigator>
  );
}

const Stack = createNativeStackNavigator();
export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen name="HomeScreen" component={HomeScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="MainTab" component={MainTab} />
          <Stack.Screen name="MultipleBusiness" component={MultipleBusinessScreen} />
          <Stack.Screen name="AnalyticsScreen" component={AnalyticsScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthProvider>
  );
}
