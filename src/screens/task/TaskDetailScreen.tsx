import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { colors, typography, spacing } from '../../theme';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { TASK_STATUS_MAP, TASK_PRIORITY_MAP } from '../../utils/constants';
import { useTaskStore } from '../../store/useTaskStore';
import { SubtaskData } from '../../types/task';

type NavigationProp = {
  navigate: (screen: string, params?: Record<string, unknown>) => void;
  goBack: () => void;
};

type RouteProp = {
  params: {
    taskId: string;
  };
};

interface Props {
  navigation: NavigationProp;
  route: RouteProp;
}

const TaskDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { taskId } = route.params;

  // Zustand store에서 실제 데이터 읽기
  const task = useTaskStore((s) => s.tasks.find((t) => t.id === taskId));
  const allSubtasks = useTaskStore((s) => s.subtasks);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const toggleSubtaskComplete = useTaskStore((s) => s.toggleSubtaskComplete);
  const deleteSubtask = useTaskStore((s) => s.deleteSubtask);

  // filter/sort는 useMemo로 처리 (셀렉터에서 새 배열 생성하면 무한 루프 발생)
  const subtasks = useMemo(
    () =>
      allSubtasks
        .filter((st) => st.taskId === taskId)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [allSubtasks, taskId],
  );

  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 500);
  }, []);

  const formatDate = (timestamp: number | null): string => {
    if (!timestamp) return '-';
    const date = new Date(timestamp);
    return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
  };

  const handleEditTask = () => {
    navigation.navigate('TaskCreate', { taskId });
  };

  const handleAddSubtask = () => {
    navigation.navigate('SubtaskCreate', { taskId });
  };

  const handleEditSubtask = (subtaskId: string) => {
    navigation.navigate('SubtaskCreate', { taskId, subtaskId });
  };

  const handleDeleteSubtask = (subtask: SubtaskData) => {
    Alert.alert(
      '하위 업무 삭제',
      `"${subtask.title}"을(를) 삭제하시겠습니까?`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => deleteSubtask(subtask.id),
        },
      ],
    );
  };

  const handleDeleteTask = () => {
    Alert.alert(
      '업무 삭제',
      '이 업무를 삭제하시겠습니까?\n하위 업무도 모두 삭제됩니다.',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            setDeleting(true);
            try {
              deleteTask(taskId);
              navigation.goBack();
            } catch (error) {
              Alert.alert('오류', '삭제 중 문제가 발생했습니다.');
              setDeleting(false);
            }
          },
        },
      ],
    );
  };

  if (!task) {
    return (
      <View style={styles.container}>
        <EmptyState title="업무를 찾을 수 없습니다" message="해당 업무가 존재하지 않습니다." />
      </View>
    );
  }

  const statusInfo = TASK_STATUS_MAP[task.status];
  const priorityInfo = TASK_PRIORITY_MAP[task.priority];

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
        {/* 업무 정보 카드 */}
        <Card style={styles.infoCard}>
          <Text style={styles.taskTitle}>{task.title}</Text>
          {task.description ? (
            <Text style={styles.taskDescription}>{task.description}</Text>
          ) : null}

          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: statusInfo?.color || colors.gray }]}>
              <Text style={styles.badgeText}>{statusInfo?.label || task.status}</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: priorityInfo?.color || colors.gray }]}>
              <Text style={styles.badgeText}>{priorityInfo?.label || task.priority}</Text>
            </View>
          </View>

          <View style={styles.dateRow}>
            <View style={styles.dateItem}>
              <Text style={styles.dateLabel}>시작일</Text>
              <Text style={styles.dateValue}>{formatDate(task.startDate)}</Text>
            </View>
            <View style={styles.dateItem}>
              <Text style={styles.dateLabel}>마감일</Text>
              <Text style={styles.dateValue}>{formatDate(task.dueDate)}</Text>
            </View>
          </View>

          {/* 진행률 */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>진행률</Text>
              <Text style={styles.progressPercentage}>{task.progress}%</Text>
            </View>
            <View style={styles.progressBarContainer}>
              <View
                style={[
                  styles.progressBar,
                  {
                    width: `${task.progress}%`,
                    backgroundColor:
                      task.progress >= 80
                        ? colors.success
                        : task.progress >= 40
                        ? colors.primary
                        : colors.warning,
                  },
                ]}
              />
            </View>
            {subtasks.length > 0 && (
              <Text style={styles.progressHint}>
                하위업무 {subtasks.filter((s) => s.status === 'completed').length}/{subtasks.length} 완료
              </Text>
            )}
          </View>
        </Card>

        {/* 하위 업무 섹션 */}
        <View style={styles.subtaskSection}>
          <View style={styles.subtaskHeader}>
            <Text style={styles.subtaskSectionTitle}>
              하위 업무 ({subtasks.length})
            </Text>
            <TouchableOpacity
              style={styles.addSubtaskButton}
              onPress={handleAddSubtask}
              activeOpacity={0.7}
            >
              <Text style={styles.addSubtaskButtonText}>+ 추가</Text>
            </TouchableOpacity>
          </View>

          {subtasks.length > 0 ? (
            subtasks.map((subtask) => {
              const isCompleted = subtask.status === 'completed';
              const subStatusInfo = TASK_STATUS_MAP[subtask.status];

              return (
                <Card key={subtask.id} style={styles.subtaskCard}>
                  <View style={styles.subtaskRow}>
                    {/* 체크박스 */}
                    <TouchableOpacity
                      style={[
                        styles.checkbox,
                        isCompleted && styles.checkboxChecked,
                      ]}
                      onPress={() => toggleSubtaskComplete(subtask.id)}
                      activeOpacity={0.7}
                    >
                      {isCompleted && (
                        <Text style={styles.checkmark}>✓</Text>
                      )}
                    </TouchableOpacity>

                    {/* 내용 */}
                    <TouchableOpacity
                      style={styles.subtaskContent}
                      onPress={() => handleEditSubtask(subtask.id)}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.subtaskItemTitle,
                          isCompleted && styles.subtaskCompleted,
                        ]}
                        numberOfLines={1}
                      >
                        {subtask.title}
                      </Text>
                      <View style={styles.subtaskMeta}>
                        {subtask.teamMemberId ? (
                          <Text style={styles.subtaskAssignee}>
                            {subtask.teamMemberId}
                          </Text>
                        ) : null}
                        <View style={[styles.subtaskStatusBadge, { backgroundColor: subStatusInfo?.color || colors.gray }]}>
                          <Text style={styles.subtaskStatusText}>
                            {subStatusInfo?.label || subtask.status}
                          </Text>
                        </View>
                        {subtask.dueDate && (
                          <Text style={styles.subtaskDueDate}>
                            ~{formatDate(subtask.dueDate)}
                          </Text>
                        )}
                      </View>
                    </TouchableOpacity>

                    {/* 삭제 버튼 */}
                    <TouchableOpacity
                      style={styles.subtaskDeleteBtn}
                      onPress={() => handleDeleteSubtask(subtask)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.subtaskDeleteText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                </Card>
              );
            })
          ) : (
            <EmptyState
              title="하위 업무 없음"
              message="+ 추가 버튼으로 하위 업무를 추가해 보세요"
            />
          )}
        </View>

        {/* 수정/삭제 버튼 */}
        <View style={styles.actionSection}>
          <TouchableOpacity
            style={styles.editButton}
            onPress={handleEditTask}
            activeOpacity={0.7}
          >
            <Text style={styles.editButtonText}>업무 수정</Text>
          </TouchableOpacity>

          <Button
            title="업무 삭제"
            onPress={handleDeleteTask}
            loading={deleting}
            disabled={deleting}
            style={styles.deleteButton}
            textStyle={styles.deleteButtonText}
          />
        </View>
      </ScrollView>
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
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  infoCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  taskTitle: {
    ...typography.h2,
    color: colors.text,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  taskDescription: {
    ...typography.body1,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 22,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 12,
  },
  badgeText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '600',
  },
  dateRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    gap: spacing.lg,
  },
  dateItem: {
    flex: 1,
  },
  dateLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  dateValue: {
    ...typography.body1,
    color: colors.text,
    fontWeight: '600',
  },
  progressSection: {
    marginTop: spacing.sm,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  progressLabel: {
    ...typography.body2,
    color: colors.text,
    fontWeight: '600',
  },
  progressPercentage: {
    ...typography.body1,
    color: colors.primary,
    fontWeight: '700',
  },
  progressBarContainer: {
    height: 10,
    backgroundColor: colors.border,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 5,
  },
  progressHint: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 4,
    textAlign: 'right',
  },

  // 하위업무 섹션
  subtaskSection: {
    marginBottom: spacing.lg,
  },
  subtaskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  subtaskSectionTitle: {
    ...typography.h3,
    color: colors.text,
    fontWeight: '700',
  },
  addSubtaskButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 16,
    backgroundColor: colors.primary,
  },
  addSubtaskButtonText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '600',
  },
  subtaskCard: {
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    marginRight: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  checkmark: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  subtaskContent: {
    flex: 1,
  },
  subtaskItemTitle: {
    ...typography.body1,
    color: colors.text,
    fontWeight: '500',
    marginBottom: 4,
  },
  subtaskCompleted: {
    textDecorationLine: 'line-through',
    color: colors.textSecondary,
  },
  subtaskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  subtaskAssignee: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  subtaskStatusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  subtaskStatusText: {
    fontSize: 10,
    color: colors.white,
    fontWeight: '600',
  },
  subtaskDueDate: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  subtaskDeleteBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.xs,
  },
  subtaskDeleteText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },

  // 하단 액션
  actionSection: {
    gap: spacing.sm,
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  editButton: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButtonText: {
    ...typography.body1,
    color: colors.white,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.error,
  },
  deleteButtonText: {
    color: colors.error,
  },
});

export default TaskDetailScreen;
