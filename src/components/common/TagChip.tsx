import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { colors, typography, spacing, borderRadius } from '../../theme';

type TagChipSize = 'small' | 'medium';

interface TagChipProps {
  label: string;
  onRemove?: () => void;
  color?: string;
  size?: TagChipSize;
}

/** 태그를 표시하는 작은 라운드 칩 컴포넌트 */
export function TagChip({
  label,
  onRemove,
  color = colors.primary,
  size = 'medium',
}: TagChipProps) {
  const chipStyle: ViewStyle[] = [
    styles.chip,
    size === 'small' ? styles.chipSmall : styles.chipMedium,
    { backgroundColor: `${color}18` }, // 배경에 투명도 적용
  ];

  return (
    <View style={chipStyle}>
      <Text
        style={[
          styles.label,
          size === 'small' && styles.labelSmall,
          { color },
        ]}
        numberOfLines={1}>
        {label}
      </Text>

      {/* 삭제 버튼 (onRemove가 제공된 경우에만 표시) */}
      {onRemove && (
        <TouchableOpacity
          style={[styles.removeButton, { backgroundColor: `${color}30` }]}
          onPress={onRemove}
          hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}>
          <Text style={[styles.removeText, { color }]}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.full,
    alignSelf: 'flex-start',
  },
  chipSmall: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  chipMedium: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  label: {
    ...typography.caption,
    fontWeight: '500',
  },
  labelSmall: {
    fontSize: 10,
    lineHeight: 14,
  },
  removeButton: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.xs,
  },
  removeText: {
    fontSize: 8,
    fontWeight: '700',
  },
});
