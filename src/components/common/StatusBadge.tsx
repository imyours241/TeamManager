import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing, borderRadius } from '../../theme';

interface StatusBadgeProps {
  status: string;
  label: string;
  color?: string;
}

/** 상태를 표시하는 작은 필 형태의 배지 */
export function StatusBadge({ status, label, color }: StatusBadgeProps) {
  // 상태별 기본 색상 매핑
  const badgeColor = color || getDefaultColor(status);

  return (
    <View style={[styles.badge, { backgroundColor: `${badgeColor}18` }]}>
      <View style={[styles.dot, { backgroundColor: badgeColor }]} />
      <Text style={[styles.label, { color: badgeColor }]}>{label}</Text>
    </View>
  );
}

/** 상태값에 따른 기본 색상 반환 */
function getDefaultColor(status: string): string {
  switch (status) {
    case 'completed':
      return colors.statusCompleted;
    case 'in_progress':
      return colors.statusInProgress;
    case 'not_started':
      return colors.statusNotStarted;
    case 'issue':
      return colors.statusIssue;
    default:
      return colors.secondary;
  }
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: spacing.xs,
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
  },
});
