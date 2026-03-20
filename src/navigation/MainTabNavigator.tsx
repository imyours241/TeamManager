import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainTabParamList } from './types';
import MeetingStackNavigator from './MeetingStackNavigator';
import TeamStackNavigator from './TeamStackNavigator';
import TaskStackNavigator from './TaskStackNavigator';
import SettingsStackNavigator from './SettingsStackNavigator';
import { colors, typography } from '../theme';

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 0);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textDisabled,
        tabBarLabelStyle: { ...typography.caption, fontWeight: '600' },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.borderLight,
          height: 60 + bottomInset,
          paddingBottom: 8 + bottomInset,
          paddingTop: 4,
        },
      }}>
      <Tab.Screen
        name="MeetingTab"
        component={MeetingStackNavigator}
        options={{
          tabBarLabel: '회의록',
          tabBarIcon: ({ color }) => (
            <TabIcon emoji="📝" color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="TeamTab"
        component={TeamStackNavigator}
        options={{
          tabBarLabel: '팀원관리',
          tabBarIcon: ({ color }) => (
            <TabIcon emoji="👥" color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="TaskTab"
        component={TaskStackNavigator}
        options={{
          tabBarLabel: '업무관리',
          tabBarIcon: ({ color }) => (
            <TabIcon emoji="📋" color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsStackNavigator}
        options={{
          tabBarLabel: '설정',
          tabBarIcon: ({ color }) => (
            <TabIcon emoji="⚙️" color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

function TabIcon({ emoji }: { emoji: string; color: string }) {
  return <Text style={{ fontSize: 22 }}>{emoji}</Text>;
}
