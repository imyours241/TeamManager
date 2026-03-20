import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing } from '../../theme';
import { Card } from '../common/Card';
import { StatusBadge } from '../common/StatusBadge';
import { ProgressBar } from './ProgressBar';
import { TaskData, TaskPriority, TaskStatus } from '../../types/task';
import { formatDateShort } from '../../utils/dateUtils';

interface TaskCardProps {
  task: TaskData;
  onPress?: () => void;
}

/** 업무 카드 (우선순위 표시, 진행률 바, 상태 배지 포함) */
export function TaskCard({ task, onPress }: TaskCardProps) {
  const priorityConfig = PRIORITY_CONFIG[task.priority];
  const statusConfig = STATUS_CONFIG[task.status];

  return (
    <Card onPress={onPress}>
      <View style={styles.container}>
        {/* 좌측 우선순위 인디케이터 */}
        <View
          style={[
            styles.priorityBar,
            { backgroundColor: priorityConfig.color },
          ]}
        />

        <View style={styles.content}>
          {/* 상단: 제목과 상태 배지 */}
          <View style={styles.header}>
            <Text style={styles.title} numberOfLines={1}>
              {task.title}
            </Text>
            <StatusBadge
              status={task.status}
              label={statusConfig.label}
              color={statusConfig.color}
            />
          </View>

          {/* 설명 */}
          {task.description ? (
            <Text style={styles.description} numberOfLines={1}>
              {task.description}
            </Text>
          ) : null}

          {/* 진행률 바 */}
          <ProgressBar
            progress={task.progress}
            color={statusConfig.color}
            height={4}
          />

          {/* 하단: 우선순위, 마감일 */}
          <View style={styles.footer}>
            <View style={styles.metaRow}>
              <Text style={styles.priorityIcon}>{priorityConfig.icon}</Text>
              <Text style={styles.metaText}>{priorityConfig.label}</Text>
            </View>

            {task.dueDate && (
              <Text style={styles.dueDate}>
                📅 {formatDateShort(task.dueDate)}
              </Text>
            )}
          </View>
        </View>
      </View>
    </Card>
  );
}

/** 우선순위별 설정 */
const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; color: string; icon: string }
> = {
  high: { label: '높음', color: colors.priorityHigh, icon: '🔴' },
  medium: { label: '보통', color: colors.priorityMedium, icon: '🟡' },
  low: { label: '낮음', color: colors.priorityLow, icon: '🟢' },
};

/** 상태별 설정 */
const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string }> = {
  not_started: { label: '시작 전', color: colors.statusNotStarted },
  in_progress: { label: '진행 중', color: colors.statusInProgress },
  completed: { label: '완료', color: colors.statusCompleted },
  issue: { label: '이슈', color: colors.statusIssue },
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  priorityBar: {
    width: 4,
    borderRadius: 2,
    marginRight: spacing.md,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.subtitle2,
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.sm,
  },
  description: {
    ...typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priorityIcon: {
    fontSize: 10,
    marginRight: spacing.xs,
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  dueDate: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
