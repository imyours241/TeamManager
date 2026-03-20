import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MeetingStackParamList } from './types';
import MeetingListScreen from '../screens/meeting/MeetingListScreen';
import MeetingCreateScreen from '../screens/meeting/MeetingCreateScreen';
import MeetingDetailScreen from '../screens/meeting/MeetingDetailScreen';
import MeetingSearchScreen from '../screens/meeting/MeetingSearchScreen';
import VoiceRecordingScreen from '../screens/meeting/VoiceRecordingScreen';
import { colors } from '../theme';

const Stack = createNativeStackNavigator<MeetingStackParamList>();

export default function MeetingStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '600' },
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="MeetingList"
        component={MeetingListScreen}
        options={{ title: '회의록' }}
      />
      <Stack.Screen
        name="MeetingCreate"
        component={MeetingCreateScreen}
        options={({ route }) => ({
          title: route.params?.meetingId ? '회의록 수정' : '회의록 작성',
        })}
      />
      <Stack.Screen
        name="MeetingDetail"
        component={MeetingDetailScreen}
        options={{ title: '회의록 상세' }}
      />
      <Stack.Screen
        name="MeetingSearch"
        component={MeetingSearchScreen}
        options={{ title: '회의록 검색' }}
      />
      <Stack.Screen
        name="VoiceRecording"
        component={VoiceRecordingScreen}
        options={{
          title: '음성 녹음',
          presentation: 'fullScreenModal',
        }}
      />
    </Stack.Navigator>
  );
}
