import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import DatePicker from 'react-native-date-picker';
import { colors, typography, spacing } from '../../theme';
import { Button } from '../../components/common/Button';
import { TextInput } from '../../components/common/TextInput';
import { TASK_STATUS_MAP, TASK_PRIORITY_MAP } from '../../utils/constants';
import { useTaskStore } from '../../store/useTaskStore';
import { useAuthStore } from '../../store/useAuthStore';
import { TaskStatus, TaskPriority } from '../../types/task';

type NavigationProp = {
  goBack: () => void;
};

type RouteProp = {
  params?: {
    taskId?: string;
  };
};

interface Props {
  navigation: NavigationProp;
  route: RouteProp;
}

const statusOptions: { key: TaskStatus; label: string }[] = [
  { key: 'not_started', label: '미시작' },
  { key: 'in_progress', label: '진행중' },
  { key: 'completed', label: '완료' },
  { key: 'issue', label: '이슈' },
];

const priorityOptions: { key: TaskPriority; label: string }[] = [
  { key: 'high', label: '높음' },
  { key: 'medium', label: '보통' },
  { key: 'low', label: '낮음' },
];

const TaskCreateScreen: React.FC<Props> = ({ navigation, route }) => {
  const taskId = route.params?.taskId;
  const existingTask = useTaskStore((s) => s.tasks.find((t) => t.id === taskId));
  const addTask = useTaskStore((s) => s.addTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const user = useAuthStore((s) => s.user);
  const isEditing = !!existingTask;

  const [title, setTitle] = useState<string>(existingTask?.title || '');
  const [description, setDescription] = useState<string>(existingTask?.description || '');
  const [status, setStatus] = useState<TaskStatus>(existingTask?.status || 'not_started');
  const [priority, setPriority] = useState<TaskPriority>(existingTask?.priority || 'medium');
  const getDefaultStartDate = (): Date => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const getDefaultDueDate = (from: Date): Date => {
    const d = new Date(from);
    d.setDate(d.getDate() + 7);
    return d;
  };

  const [startDate, setStartDate] = useState<Date | null>(
    existingTask?.startDate
      ? new Date(existingTask.startDate)
      : getDefaultStartDate(),
  );
  const [dueDate, setDueDate] = useState<Date | null>(
    existingTask?.dueDate
      ? new Date(existingTask.dueDate)
      : getDefaultDueDate(getDefaultStartDate()),
  );
  const [titleError, setTitleError] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);

  // Date picker modal state
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showDueDatePicker, setShowDueDatePicker] = useState(false);

  const formatDate = (date: Date | null): string => {
    if (!date) return '';
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const validateForm = useCallback((): boolean => {
    let isValid = true;

    if (!title.trim()) {
      setTitleError('업무명을 입력해 주세요');
      isValid = false;
    } else {
      setTitleError('');
    }

    if (startDate && dueDate) {
      if (startDate > dueDate) {
        Alert.alert('날짜 오류', '마감일은 시작일 이후여야 합니다.');
        isValid = false;
      }
    }

    return isValid;
  }, [title, startDate, dueDate]);

  const handleSave = useCallback(async () => {
    if (!validateForm()) return;
    if (!user) {
      Alert.alert('오류', '로그인이 필요합니다.');
      return;
    }

    setSaving(true);
    try {
      if (isEditing && existingTask?.id) {
        updateTask(existingTask.id, {
          title: title.trim(),
          description: description.trim(),
          status,
          priority,
          startDate,
          dueDate,
        });
      } else {
        addTask(user.uid, {
          title: title.trim(),
          description: description.trim(),
          status,
          priority,
          startDate,
          dueDate,
        });
      }

      Alert.alert(
        isEditing ? '수정 완료' : '생성 완료',
        isEditing ? '업무가 수정되었습니다.' : '새 업무가 생성되었습니다.',
        [{ text: '확인', onPress: () => navigation.goBack() }],
      );
    } catch (error) {
      Alert.alert('오류', '저장 중 문제가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  }, [
    title,
    description,
    status,
    priority,
    startDate,
    dueDate,
    isEditing,
    existingTask,
    validateForm,
    navigation,
    user,
    addTask,
    updateTask,
  ]);

  const renderPickerSection = (
    label: string,
    options: { key: string; label: string }[],
    selectedKey: string,
    onSelect: (key: string) => void,
    colorMap?: Record<string, { color: string }>,
  ) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.pickerRow}>
        {options.map((option) => {
          const isSelected = option.key === selectedKey;
          const itemColor = colorMap?.[option.key]?.color;
          return (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.pickerChip,
                isSelected && styles.pickerChipSelected,
                isSelected && itemColor
                  ? { backgroundColor: itemColor, borderColor: itemColor }
                  : {},
              ]}
              onPress={() => onSelect(option.key)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.pickerChipText,
                  isSelected && styles.pickerChipTextSelected,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const renderDateField = (
    label: string,
    dateValue: Date | null,
    onClear: () => void,
    onPress: () => void,
  ) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TouchableOpacity style={styles.dateButton} onPress={onPress} activeOpacity={0.7}>
        <Text style={[styles.dateButtonText, !dateValue && styles.dateButtonPlaceholder]}>
          {dateValue ? formatDate(dateValue) : '날짜를 선택하세요'}
        </Text>
        <Text style={styles.calendarIcon}>📅</Text>
      </TouchableOpacity>
      {dateValue && (
        <TouchableOpacity style={styles.dateClearButton} onPress={onClear}>
          <Text style={styles.dateClearText}>날짜 초기화</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* 업무명 */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>
            업무명 <Text style={styles.requiredMark}>*</Text>
          </Text>
          <TextInput
            value={title}
            onChangeText={(text: string) => {
              setTitle(text);
              if (text.trim()) setTitleError('');
            }}
            placeholder="업무명을 입력하세요"
            style={[styles.input, titleError ? styles.inputError : null]}
          />
          {titleError ? <Text style={styles.errorText}>{titleError}</Text> : null}
        </View>

        {/* 설명 */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>설명</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="업무 설명을 입력하세요"
            multiline
            numberOfLines={4}
            style={[styles.input, styles.multilineInput]}
          />
        </View>

        {/* 상태 */}
        {renderPickerSection(
          '상태',
          statusOptions,
          status,
          (key) => setStatus(key as TaskStatus),
          TASK_STATUS_MAP,
        )}

        {/* 우선순위 */}
        {renderPickerSection(
          '우선순위',
          priorityOptions,
          priority,
          (key) => setPriority(key as TaskPriority),
          TASK_PRIORITY_MAP,
        )}

        {/* 시작일 - 캘린더 날짜 선택 */}
        {renderDateField(
          '시작일',
          startDate,
          () => setStartDate(null),
          () => setShowStartDatePicker(true),
        )}

        {/* 마감일 - 캘린더 날짜 선택 */}
        {renderDateField(
          '마감일',
          dueDate,
          () => setDueDate(null),
          () => setShowDueDatePicker(true),
        )}

        {/* 저장 버튼 */}
        <View style={styles.buttonContainer}>
          <Button
            title={isEditing ? '수정하기' : '저장하기'}
            onPress={handleSave}
            loading={saving}
            disabled={saving}
          />
        </View>
      </ScrollView>

      {/* 시작일 DatePicker Modal */}
      <DatePicker
        modal
        open={showStartDatePicker}
        date={startDate || new Date()}
        mode="date"
        locale="ko"
        title="시작일 선택"
        confirmText="확인"
        cancelText="취소"
        onConfirm={(date) => {
          setShowStartDatePicker(false);
          setStartDate(date);
          // 마감일을 시작일 + 7일로 자동 설정
          const newDue = new Date(date);
          newDue.setDate(newDue.getDate() + 7);
          setDueDate(newDue);
        }}
        onCancel={() => {
          setShowStartDatePicker(false);
        }}
      />

      {/* 마감일 DatePicker Modal */}
      <DatePicker
        modal
        open={showDueDatePicker}
        date={dueDate || new Date()}
        mode="date"
        locale="ko"
        title="마감일 선택"
        confirmText="확인"
        cancelText="취소"
        onConfirm={(date) => {
          setShowDueDatePicker(false);
          setDueDate(date);
        }}
        onCancel={() => {
          setShowDueDatePicker(false);
        }}
      />
    </KeyboardAvoidingView>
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
  fieldContainer: {
    marginBottom: spacing.lg,
  },
  fieldLabel: {
    ...typography.body2,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  requiredMark: {
    color: colors.error,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    ...typography.body1,
    color: colors.text,
  },
  inputError: {
    borderColor: colors.error,
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: spacing.xs,
  },
  pickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  pickerChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pickerChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pickerChipText: {
    ...typography.body2,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  pickerChipTextSelected: {
    color: colors.white,
    fontWeight: '600',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    backgroundColor: colors.surface,
  },
  dateButtonText: {
    ...typography.body1,
    color: colors.text,
  },
  dateButtonPlaceholder: {
    color: colors.textSecondary,
  },
  calendarIcon: {
    fontSize: 18,
  },
  dateClearButton: {
    marginTop: spacing.xs,
    alignSelf: 'flex-start',
  },
  dateClearText: {
    ...typography.caption,
    color: colors.error,
  },
  buttonContainer: {
    marginTop: spacing.md,
  },
});

export default TaskCreateScreen;
