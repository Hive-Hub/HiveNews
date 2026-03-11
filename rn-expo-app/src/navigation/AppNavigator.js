import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ArticleScreen from '../screens/ArticleScreen';
import LoginScreen from '../screens/LoginScreen';
import SplashScreen from '../screens/SplashScreen';
import FeedbackScreen from '../screens/FeedbackScreen';
import ProfileScreen from '../screens/ProfileScreen';
import DetailLoaderScreen from '../screens/DetailLoaderScreen';
import AiToolSubmissionScreen from '../screens/AiToolSubmissionScreen';
import MainWrapper from './MainWrapper';
import { palette } from '../theme/palette';
import { useAuth } from '../context/AuthContext';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { isAuthLoading } = useAuth();

  if (isAuthLoading) {
    return (
      <View style={styles.loaderWrap}>
        <ActivityIndicator size="large" color={palette.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerStyle: { backgroundColor: palette.surface },
        headerTintColor: palette.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: palette.background }
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      <Stack.Screen name="MainWrapper" component={MainWrapper} options={{ headerShown: false }} />
      <Stack.Screen
        name="DetailLoader"
        component={DetailLoaderScreen}
        options={{ title: 'Loading Story' }}
      />
      <Stack.Screen
        name="Article"
        component={ArticleScreen}
        options={{ title: 'Story', presentation: 'card' }}
      />
      <Stack.Screen name="Feedback" component={FeedbackScreen} options={{ title: 'Support' }} />
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
      <Stack.Screen
        name="AiToolSubmission"
        component={AiToolSubmissionScreen}
        options={{ title: 'Submit AI Tool' }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loaderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.background
  }
});
