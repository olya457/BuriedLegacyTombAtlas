import React from 'react';
import {NavigationContainer, DefaultTheme} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {theme} from '../theme/theme';
import type {RootStackParamList} from '../types/navigation';
import ArticleDetailScreen from '../screens/ArticleDetailScreen';
import ChallengeGameScreen from '../screens/ChallengeGameScreen';
import ChallengeResultScreen from '../screens/ChallengeResultScreen';
import LoadingScreen from '../screens/LoadingScreen';
import MainTabsScreen from '../screens/MainTabsScreen';
import NoteEditorScreen from '../screens/NoteEditorScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import PyramidChamberScreen from '../screens/PyramidChamberScreen';
import SiteDetailScreen from '../screens/SiteDetailScreen';
import TowerGameScreen from '../screens/TowerGameScreen';
import TowerResultScreen from '../screens/TowerResultScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: theme.colors.bg,
    card: theme.colors.bg,
    text: theme.colors.text,
    border: theme.colors.border,
    primary: theme.colors.gold,
  },
};

function AppNavigator(): React.JSX.Element {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        initialRouteName="Loading"
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: {backgroundColor: theme.colors.bg},
        }}>
        <Stack.Screen name="Loading" component={LoadingScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="MainTabs" component={MainTabsScreen} />
        <Stack.Screen name="SiteDetail" component={SiteDetailScreen} />
        <Stack.Screen name="ArticleDetail" component={ArticleDetailScreen} />
        <Stack.Screen name="NoteEditor" component={NoteEditorScreen} />
        <Stack.Screen name="ChallengeGame" component={ChallengeGameScreen} />
        <Stack.Screen name="ChallengeResult" component={ChallengeResultScreen} />
        <Stack.Screen name="PyramidChamber" component={PyramidChamberScreen} />
        <Stack.Screen name="TowerGame" component={TowerGameScreen} />
        <Stack.Screen name="TowerResult" component={TowerResultScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default AppNavigator;
