import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemeProvider, useTheme } from './ThemeContext';
import { LanguageProvider, useLanguage } from './LanguageContext';

import Scan from "./screens/Scan";
import History from './screens/History';
import Maker from './screens/Maker';
import Settings from './screens/Settings';

const Tab = createBottomTabNavigator();

function AppNavigator() {
  const { theme, isDark } = useTheme();
  const { t } = useLanguage();
  const baseNavigationTheme = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseNavigationTheme,
    colors: {
      ...baseNavigationTheme.colors,
      primary: theme.accent,
      background: theme.background,
      card: theme.card,
      text: theme.text,
      border: theme.border,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Tab.Navigator
        screenOptions={{
          tabBarStyle: {
            backgroundColor: theme.card,
            borderTopColor: theme.border,
            borderTopWidth: 1,
          },
          tabBarActiveTintColor: isDark ? theme.accent : theme.primary,
          tabBarInactiveTintColor: theme.subtext,
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '700',
            letterSpacing: 0.8,
          },
        }}
      >
        <Tab.Screen name="SCAN" component={Scan} options={{
          headerShown: false,
          tabBarLabel: t('tabs.scan'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="qrcode-scan" color={color} size={size} />
          ),
        }} />
        <Tab.Screen name="HISTORY" component={History} options={{
          headerShown: false,
          tabBarLabel: t('tabs.history'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="history" color={color} size={size} />
          )
        }} />
        <Tab.Screen name="MAKER" component={Maker} options={{
          headerShown: false,
          tabBarLabel: t('tabs.maker'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="qrcode-edit" color={color} size={size} />
          )
        }} />
        <Tab.Screen name="SETTINGS" component={Settings} options={{
          headerShown: false,
          tabBarLabel: t('tabs.settings'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cog" color={color} size={size} />
          )
        }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AppNavigator />
      </ThemeProvider>
    </LanguageProvider>
  );
}
