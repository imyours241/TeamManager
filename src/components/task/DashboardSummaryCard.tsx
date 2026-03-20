import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import { colors, typography, spacing, borderRadius } from '../../theme';

interface DashboardSummaryCardProps {
  icon: string;
  count: number;
  label: string;
  color?: string;
  onPress?: () => void;
}

/** 대시보드 요약 카드 (아이콘, 카운트, 라벨 표시) */
export function DashboardSummaryCard({
  icon,
  count,
  label,
  color = colors.primary,
  onPress,
}: DashboardSummaryCardProps) {
  const cardStyle: ViewStyle[] = [
    styles.card,
    { borderLeftColor: color },
  ];

  const content = (
    <>
      {/* 아이콘 영역 */}
      <View style={[styles.iconContainer, { backgroundColor: `${color}18` }]}>
        <Text style={styles.icon}>{icon}</Text>
      </View>

      {/* 카운트 및 라벨 */}
      <Text style={[styles.count, { color }]}>{count}</Text>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        style={cardStyle}
        onPress={onPress}
        activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{content}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    borderLeftWidth: 3,
    // 그림자 효과
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  icon: {
    fontSize: 20,
  },
  count: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
