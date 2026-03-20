import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TaskStackParamList } from './types';
import TaskDashboardScreen from '../screens/task/TaskDashboardScreen';
import TaskListScreen from '../screens/task/TaskListScreen';
import TaskCreateScreen from '../screens/task/TaskCreateScreen';
import TaskDetailScreen from '../screens/task/TaskDetailScreen';
import SubtaskCreateScreen from '../screens/task/SubtaskCreateScreen';
import { colors } from '../theme';

const Stack = createNativeStackNavigator<TaskStackParamList>();

export default function TaskStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '600' },
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="TaskDashboard" component={TaskDashboardScreen} options={{ title: '업무관리' }} />
      <Stack.Screen name="TaskList" component={TaskListScreen as any} options={{ title: '업무 목록' }} />
      <Stack.Screen name="TaskCreate" component={TaskCreateScreen}
        options={({ route }) => ({ title: route.params?.taskId ? '업무 수정' : '업무 등록' })} />
      <Stack.Screen name="TaskDetail" component={TaskDetailScreen} options={{ title: '업무 상세' }} />
      <Stack.Screen name="SubtaskCreate" component={SubtaskCreateScreen}
        options={({ route }) => ({ title: route.params?.subtaskId ? '하위 업무 수정' : '하위 업무 추가' })} />
    </Stack.Navigator>
  );
}
