import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SettingsStackParamList } from './types';
import SettingsScreen from '../screens/settings/SettingsScreen';
import ProfileScreen from '../screens/settings/ProfileScreen';
import SyncSettingsScreen from '../screens/settings/SyncSettingsScreen';
import SttSettingsScreen from '../screens/settings/SttSettingsScreen';
import { colors } from '../theme';

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export default function SettingsStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '600' },
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: '설정' }} />
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: '프로필' }} />
      <Stack.Screen name="SyncSettings" component={SyncSettingsScreen} options={{ title: '동기화 설정' }} />
      <Stack.Screen name="SttSettings" component={SttSettingsScreen} options={{ title: 'STT 설정' }} />
    </Stack.Navigator>
  );
}
