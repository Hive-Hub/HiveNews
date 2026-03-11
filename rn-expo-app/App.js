import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import AppNavigator from './src/navigation/AppNavigator';
import { appTheme } from './src/theme/palette';
import { AuthProvider } from './src/context/AuthContext';
import { ThemeProvider, useThemeController } from './src/context/ThemeContext';
import { notificationService } from './src/services/notificationService';

const navigationRef = createNavigationContainerRef();

function AppNavigation() {
  const { isDarkMode } = useThemeController();
  const colors = isDarkMode ? appTheme.dark : appTheme.light;

  useEffect(() => {
    notificationService.setNavigationHandler((postId) => {
      if (!navigationRef.isReady()) {
        notificationService.queuePostNavigation(postId);
        return;
      }

      navigationRef.navigate('DetailLoader', { postId });
    });

    return () => {
      notificationService.setNavigationHandler(null);
    };
  }, []);

  const navTheme = {
    dark: isDarkMode,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.accent
    }
  };

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={navTheme}
      onReady={() => {
        notificationService.consumePendingNavigation();
      }}
    >
      <AppNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  useEffect(() => {
    async function bootstrapServices() {
      await notificationService.init();
      await notificationService.subscribeToTopic('news_posts');
    }

    bootstrapServices();

    return () => {
      notificationService.dispose();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppNavigation />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
