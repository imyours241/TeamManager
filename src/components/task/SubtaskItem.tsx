import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { SubtaskData } from '../../types/task';

interface SubtaskItemProps {
  subtask: SubtaskData;
  onToggle?: () => void;
  onPress?: () => void;
  assigneeName?: string;
}

/** 하위 업무 항목 (체크박스, 제목, 담당자 표시) */
export function SubtaskItem({
  subtask,
  onToggle,
  onPress,
  assigneeName,
}: SubtaskItemProps) {
  const isCompleted = subtask.status === 'completed';

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}>
      {/* 체크박스 */}
      <TouchableOpacity
        style={[styles.checkbox, isCompleted && styles.checkboxChecked]}
        onPress={onToggle}
        activeOpacity={0.7}>
        {isCompleted && <Text style={styles.checkmark}>✓</Text>}
      </TouchableOpacity>

      {/* 업무 정보 */}
      <View style={styles.content}>
        <Text
          style={[styles.title, isCompleted && styles.titleCompleted]}
          numberOfLines={1}>
          {subtask.title}
        </Text>

        {/* 담당자 (있을 경우) */}
        {assigneeName && (
          <Text style={styles.assignee} numberOfLines={1}>
            👤 {assigneeName}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: borderRadius.sm,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  checkboxChecked: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  checkmark: {
    color: colors.textInverse,
    fontSize: 14,
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  title: {
    ...typography.body2,
    color: colors.textPrimary,
  },
  titleCompleted: {
    color: colors.textDisabled,
    textDecorationLine: 'line-through',
  },
  assignee: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});
