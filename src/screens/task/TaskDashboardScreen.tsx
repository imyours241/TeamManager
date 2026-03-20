import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { colors, typography, spacing } from '../../theme';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { TASK_STATUS_MAP } from '../../utils/constants';
import { useTaskStore } from '../../store/useTaskStore';
import { TaskData } from '../../types/task';

interface SummaryCard {
  key: string;
  label: string;
  count: number;
  color: string;
  filter: string;
}

type NavigationProp = {
  navigate: (screen: string, params?: Record<string, unknown>) => void;
};

interface Props {
  navigation: NavigationProp;
}

const TaskDashboardScreen: React.FC<Props> = ({ navigation }) => {
  const { width: screenWidth } = useWindowDimensions();
  const tasks = useTaskStore((s) => s.tasks);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const statusCounts = useMemo(() => {
    const counts = { all: tasks.length, in_progress: 0, completed: 0, not_started: 0, issue: 0 };
    tasks.forEach((task) => {
      switch (task.status) {
        case 'in_progress':
          counts.in_progress++;
          break;
        case 'completed':
          counts.completed++;
          break;
        case 'not_started':
          counts.not_started++;
          break;
        case 'issue':
          counts.issue++;
          break;
      }
    });
    return counts;
  }, [tasks]);

  const summaryCards: SummaryCard[] = [
    { key: 'all', label: '전체', count: statusCounts.all, color: colors.primary, filter: 'all' },
    { key: 'in_progress', label: '진행중', count: statusCounts.in_progress, color: colors.warning, filter: 'in_progress' },
    { key: 'completed', label: '완료', count: statusCounts.completed, color: colors.success, filter: 'completed' },
    { key: 'not_started', label: '미시작', count: statusCounts.not_started, color: colors.gray, filter: 'not_started' },
    { key: 'issue', label: '이슈', count: statusCounts.issue, color: colors.error, filter: 'issue' },
  ];

  const recentTasks = useMemo(() => {
    return [...tasks]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 5);
  }, [tasks]);

  const upcomingDeadlineTasks = useMemo(() => {
    const now = Date.now();
    const sevenDaysLater = now + 7 * 24 * 60 * 60 * 1000;

    return tasks
      .filter((task) => {
        if (task.dueDate === null || task.status === 'completed') return false;
        return task.dueDate >= now && task.dueDate <= sevenDaysLater;
      })
      .sort((a, b) => (a.dueDate ?? 0) - (b.dueDate ?? 0));
  }, [tasks]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 500);
  }, []);

  const handleSummaryCardPress = (filter: string) => {
    navigation.navigate('TaskList', { filter });
  };

  const handleTaskPress = (taskId: string) => {
    navigation.navigate('TaskDetail', { taskId });
  };

  const handleCreateTask = () => {
    navigation.navigate('TaskCreate');
  };

  const getStatusBadgeStyle = (status: string) => {
    const statusInfo = TASK_STATUS_MAP[status];
    return {
      backgroundColor: statusInfo?.color || colors.gray,
    };
  };

  const formatDate = (timestamp: number | null): string => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}월 ${day}일`;
  };

  // 화면 너비에 맞게 카드 사이즈 계산 (양쪽 패딩 + 카드 간격 고려)
  const cardGap = 6;
  const horizontalPadding = spacing.md * 2;
  const totalGaps = (summaryCards.length - 1) * cardGap;
  const cardWidth = (screenWidth - horizontalPadding - totalGaps) / summaryCards.length;

  const renderSummaryCard = (item: SummaryCard) => (
    <TouchableOpacity
      key={item.key}
      style={[styles.summaryCard, { backgroundColor: item.color, width: cardWidth }]}
      onPress={() => handleSummaryCardPress(item.filter)}
      activeOpacity={0.7}
    >
      <Text style={styles.summaryCount}>{item.count}</Text>
      <Text style={styles.summaryLabel}>{item.label}</Text>
    </TouchableOpacity>
  );

  const renderTaskCard = (task: TaskData) => (
    <TouchableOpacity
      key={task.id}
      onPress={() => handleTaskPress(task.id)}
      activeOpacity={0.7}
    >
      <Card style={styles.taskCard}>
        <View style={styles.taskCardHeader}>
          <Text style={styles.taskTitle} numberOfLines={1}>
            {task.title}
          </Text>
          <View style={[styles.statusBadge, getStatusBadgeStyle(task.status)]}>
            <Text style={styles.statusBadgeText}>
              {TASK_STATUS_MAP[task.status]?.label || task.status}
            </Text>
          </View>
        </View>
        <View style={styles.taskCardFooter}>
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${task.progress}%` }]} />
          </View>
          {task.dueDate ? (
            <Text style={styles.taskDueDate}>
              ~{formatDate(task.dueDate)}
            </Text>
          ) : null}
        </View>
      </Card>
    </TouchableOpacity>
  );

  const renderDeadlineTaskCard = (task: TaskData) => {
    const daysLeft = Math.ceil(
      ((task.dueDate ?? 0) - Date.now()) / (1000 * 60 * 60 * 24),
    );

    return (
      <TouchableOpacity
        key={task.id}
        onPress={() => handleTaskPress(task.id)}
        activeOpacity={0.7}
      >
        <Card style={styles.deadlineCard}>
          <View style={styles.deadlineCardContent}>
            <View style={styles.deadlineInfo}>
              <Text style={styles.taskTitle} numberOfLines={1}>
                {task.title}
              </Text>
              <Text style={styles.deadlineDateText}>
                마감: {formatDate(task.dueDate)}
              </Text>
            </View>
            <View
              style={[
                styles.daysLeftBadge,
                { backgroundColor: daysLeft <= 2 ? colors.error : colors.warning },
              ]}
            >
              <Text style={styles.daysLeftText}>D-{daysLeft}</Text>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* 요약 카드 */}
        <View style={styles.summaryRow}>
          {summaryCards.map(renderSummaryCard)}
        </View>

        {/* 최근 업무 */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>최근 업무</Text>
            <TouchableOpacity onPress={() => handleSummaryCardPress('all')}>
              <Text style={styles.seeAllText}>전체보기</Text>
            </TouchableOpacity>
          </View>
          {recentTasks.length > 0 ? (
            recentTasks.map(renderTaskCard)
          ) : (
            <EmptyState
              title="업무가 없습니다"
              message="새로운 업무를 추가해 보세요"
            />
          )}
        </View>

        {/* 마감 임박 */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>마감 임박</Text>
            <Text style={styles.sectionSubtitle}>7일 이내</Text>
          </View>
          {upcomingDeadlineTasks.length > 0 ? (
            upcomingDeadlineTasks.map(renderDeadlineTaskCard)
          ) : (
            <EmptyState
              title="마감 임박 업무 없음"
              message="7일 이내 마감 예정인 업무가 없습니다"
            />
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={handleCreateTask}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
    gap: 6,
  },
  summaryCard: {
    height: 72,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: 4,
  },
  summaryCount: {
    fontSize: 22,
    color: colors.white,
    fontWeight: '700',
  },
  summaryLabel: {
    fontSize: 11,
    color: colors.white,
    marginTop: 2,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    fontWeight: '700',
  },
  sectionSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  seeAllText: {
    ...typography.body2,
    color: colors.primary,
    fontWeight: '600',
  },
  taskCard: {
    marginBottom: spacing.sm,
    padding: spacing.md,
  },
  taskCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  taskTitle: {
    ...typography.body1,
    color: colors.text,
    fontWeight: '600',
    flex: 1,
    marginRight: spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: 8,
  },
  statusBadgeText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '600',
    fontSize: 11,
  },
  taskCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  progressBarContainer: {
    flex: 1,
    height: 6,
    backgroundColor: colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  taskDueDate: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  deadlineCard: {
    marginBottom: spacing.sm,
    padding: spacing.md,
  },
  deadlineCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deadlineInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  deadlineDateText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 4,
  },
  daysLeftBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
    minWidth: 48,
    alignItems: 'center',
  },
  daysLeftText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.27,
    shadowRadius: 4.65,
  },
  fabText: {
    fontSize: 28,
    color: colors.white,
    fontWeight: '400',
    lineHeight: 30,
  },
});

export default TaskDashboardScreen;
