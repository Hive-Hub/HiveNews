import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import NewsFeedScreen from '../screens/NewsFeedScreen';
import AiToolsScreen from '../screens/AiToolsScreen';
import GithubReposScreen from '../screens/GithubReposScreen';
import AnimatedBottomMenuBar from '../components/AnimatedBottomMenuBar';

const Tab = createBottomTabNavigator();

export default function MainWrapper() {
  return (
    <Tab.Navigator
      tabBar={(props) => <AnimatedBottomMenuBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: 'Home', tabBarEmoji: '🏠' }}
      />
      <Tab.Screen
        name="News"
        component={NewsFeedScreen}
        options={{ tabBarLabel: 'News', tabBarEmoji: '📰' }}
      />
      <Tab.Screen
        name="AI Tools"
        component={AiToolsScreen}
        options={{ tabBarLabel: 'Tools', tabBarEmoji: '🤖' }}
      />
      <Tab.Screen
        name="Repos"
        component={GithubReposScreen}
        options={{ tabBarLabel: 'Repos', tabBarEmoji: '💻' }}
      />
    </Tab.Navigator>
  );
}
