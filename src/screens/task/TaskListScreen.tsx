import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { colors, typography, spacing } from '../../theme';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { TASK_STATUS_MAP, TASK_PRIORITY_MAP } from '../../utils/constants';
import { useTaskStore } from '../../store/useTaskStore';
import { TaskData } from '../../types/task';

type SortField = 'createdAt' | 'dueDate' | 'priority';

type NavigationProp = {
  navigate: (screen: string, params?: Record<string, unknown>) => void;
};

type RouteProp = {
  params?: {
    filter?: string;
  };
};

interface Props {
  navigation: NavigationProp;
  route: RouteProp;
}

const statusFilters = [
  { key: 'all', label: '전체' },
  { key: 'not_started', label: '미시작' },
  { key: 'in_progress', label: '진행중' },
  { key: 'completed', label: '완료' },
  { key: 'issue', label: '이슈' },
];

const priorityFilters = [
  { key: 'all', label: '전체' },
  { key: 'high', label: '높음' },
  { key: 'medium', label: '보통' },
  { key: 'low', label: '낮음' },
];

const TaskListScreen: React.FC<Props> = ({ navigation, route }) => {
  const initialFilter = route.params?.filter || 'all';

  const tasks = useTaskStore((s) => s.tasks);
  const [selectedStatus, setSelectedStatus] = useState<string>(initialFilter);
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const filteredTasks = useMemo(() => {
    let filtered = [...tasks];

    if (selectedStatus !== 'all') {
      filtered = filtered.filter((task) => task.status === selectedStatus);
    }

    if (selectedPriority !== 'all') {
      filtered = filtered.filter((task) => task.priority === selectedPriority);
    }

    filtered.sort((a, b) => {
      switch (sortField) {
        case 'dueDate':
          if (a.dueDate === null) return 1;
          if (b.dueDate === null) return -1;
          return a.dueDate - b.dueDate;
        case 'priority': {
          const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
          return (priorityOrder[a.priority] ?? 3) - (priorityOrder[b.priority] ?? 3);
        }
        case 'createdAt':
        default:
          return b.createdAt - a.createdAt;
      }
    });

    return filtered;
  }, [tasks, selectedStatus, selectedPriority, sortField]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 500);
  }, []);

  const toggleSort = () => {
    const sortOptions: SortField[] = ['createdAt', 'dueDate', 'priority'];
    const currentIndex = sortOptions.indexOf(sortField);
    const nextIndex = (currentIndex + 1) % sortOptions.length;
    setSortField(sortOptions[nextIndex]);
  };

  const getSortLabel = (): string => {
    switch (sortField) {
      case 'dueDate':
        return '마감일순';
      case 'priority':
        return '우선순위순';
      case 'createdAt':
      default:
        return '최신순';
    }
  };

  const handleTaskPress = (taskId: string) => {
    navigation.navigate('TaskDetail', { taskId });
  };

  const formatDate = (timestamp: number | null): string => {
    if (!timestamp) return '-';
    const date = new Date(timestamp);
    return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
  };

  const getPriorityIndicatorColor = (priority: string): string => {
    const priorityInfo = TASK_PRIORITY_MAP[priority];
    return priorityInfo?.color || colors.gray;
  };

  const renderFilterBar = () => (
    <View style={styles.filterContainer}>
      {/* 상태 필터 */}
      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>상태</Text>
        <ScrollableChips
          items={statusFilters}
          selectedKey={selectedStatus}
          onSelect={setSelectedStatus}
        />
      </View>

      {/* 우선순위 필터 */}
      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>우선순위</Text>
        <ScrollableChips
          items={priorityFilters}
          selectedKey={selectedPriority}
          onSelect={setSelectedPriority}
        />
      </View>

      {/* 정렬 토글 */}
      <TouchableOpacity style={styles.sortButton} onPress={toggleSort}>
        <Text style={styles.sortButtonText}>{getSortLabel()}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderTaskItem = ({ item }: { item: TaskData }) => {
    const statusInfo = TASK_STATUS_MAP[item.status];
    const priorityColor = getPriorityIndicatorColor(item.priority);

    return (
      <TouchableOpacity
        onPress={() => handleTaskPress(item.id)}
        activeOpacity={0.7}
      >
        <Card style={styles.taskCard}>
          <View style={styles.taskCardRow}>
            {/* 우선순위 인디케이터 */}
            <View
              style={[styles.priorityIndicator, { backgroundColor: priorityColor }]}
            />

            <View style={styles.taskCardContent}>
              {/* 상단: 제목 + 상태 */}
              <View style={styles.taskCardHeader}>
                <Text style={styles.taskTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: statusInfo?.color || colors.gray },
                  ]}
                >
                  <Text style={styles.statusBadgeText}>
                    {statusInfo?.label || item.status}
                  </Text>
                </View>
              </View>

              {/* 진행률 바 */}
              <View style={styles.progressRow}>
                <View style={styles.progressBarContainer}>
                  <View
                    style={[
                      styles.progressBar,
                      { width: `${item.progress}%` },
                    ]}
                  />
                </View>
                <Text style={styles.progressText}>{item.progress}%</Text>
              </View>

              {/* 하단: 마감일 */}
              <View style={styles.taskCardFooter}>
                <Text style={styles.dueDateText}>
                  마감: {formatDate(item.dueDate)}
                </Text>
                <Text style={styles.priorityText}>
                  {TASK_PRIORITY_MAP[item.priority]?.label || item.priority}
                </Text>
              </View>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {renderFilterBar()}
      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id}
        renderItem={renderTaskItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            title="업무가 없습니다"
            message="조건에 맞는 업무가 없습니다"
          />
        }
      />
    </View>
  );
};

// ScrollableChips 내부 컴포넌트
interface ChipItem {
  key: string;
  label: string;
}

interface ScrollableChipsProps {
  items: ChipItem[];
  selectedKey: string;
  onSelect: (key: string) => void;
}

const ScrollableChips: React.FC<ScrollableChipsProps> = ({
  items,
  selectedKey,
  onSelect,
}) => (
  <View style={chipStyles.container}>
    {items.map((item) => {
      const isSelected = item.key === selectedKey;
      return (
        <TouchableOpacity
          key={item.key}
          style={[chipStyles.chip, isSelected && chipStyles.chipSelected]}
          onPress={() => onSelect(item.key)}
          activeOpacity={0.7}
        >
          <Text
            style={[
              chipStyles.chipText,
              isSelected && chipStyles.chipTextSelected,
            ]}
          >
            {item.label}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

const chipStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  chipTextSelected: {
    color: colors.white,
    fontWeight: '600',
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  filterContainer: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterSection: {
    marginBottom: spacing.sm,
  },
  filterLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  sortButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 16,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  sortButtonText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  listContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  taskCard: {
    marginBottom: spacing.sm,
    padding: 0,
    overflow: 'hidden',
  },
  taskCardRow: {
    flexDirection: 'row',
  },
  priorityIndicator: {
    width: 4,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  taskCardContent: {
    flex: 1,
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
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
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
  progressText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    minWidth: 35,
    textAlign: 'right',
  },
  taskCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dueDateText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  priorityText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
  },
});

export default TaskListScreen;
