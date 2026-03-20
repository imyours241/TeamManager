import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TeamStackParamList } from './types';
import TeamMemberListScreen from '../screens/team/TeamMemberListScreen';
import TeamMemberCreateScreen from '../screens/team/TeamMemberCreateScreen';
import TeamMemberDetailScreen from '../screens/team/TeamMemberDetailScreen';
import ObservationListScreen from '../screens/team/ObservationListScreen';
import ObservationCreateScreen from '../screens/team/ObservationCreateScreen';
import ObservationCategoryScreen from '../screens/team/ObservationCategoryScreen';
import InterviewListScreen from '../screens/team/InterviewListScreen';
import InterviewCreateScreen from '../screens/team/InterviewCreateScreen';
import InterviewDetailScreen from '../screens/team/InterviewDetailScreen';
import CoachingGuideScreen from '../screens/team/CoachingGuideScreen';
import CoachingTemplateScreen from '../screens/team/CoachingTemplateScreen';
import { colors } from '../theme';

const Stack = createNativeStackNavigator<TeamStackParamList>();

export default function TeamStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '600' },
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="TeamMemberList" component={TeamMemberListScreen} options={{ title: '팀원관리' }} />
      <Stack.Screen name="TeamMemberCreate" component={TeamMemberCreateScreen}
        options={({ route }) => ({ title: route.params?.memberId ? '팀원 정보 수정' : '팀원 등록' })} />
      <Stack.Screen name="TeamMemberDetail" component={TeamMemberDetailScreen} options={{ title: '팀원 상세' }} />
      <Stack.Screen name="ObservationList" component={ObservationListScreen} options={{ title: '관찰 기록' }} />
      <Stack.Screen name="ObservationCreate" component={ObservationCreateScreen} options={{ title: '관찰 기록 작성' }} />
      <Stack.Screen name="ObservationCategory" component={ObservationCategoryScreen} options={{ title: '관찰 항목 관리' }} />
      <Stack.Screen name="InterviewList" component={InterviewListScreen} options={{ title: '면담 기록' }} />
      <Stack.Screen name="InterviewCreate" component={InterviewCreateScreen} options={{ title: '면담 기록 작성' }} />
      <Stack.Screen name="InterviewDetail" component={InterviewDetailScreen} options={{ title: '면담 상세' }} />
      <Stack.Screen name="CoachingGuide" component={CoachingGuideScreen} options={{ title: '코칭 가이드' }} />
      <Stack.Screen name="CoachingTemplate" component={CoachingTemplateScreen} options={{ title: '코칭 템플릿 관리' }} />
    </Stack.Navigator>
  );
}
