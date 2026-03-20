import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { colors, spacing } from '../../theme';

interface FloatingActionButtonProps {
  onPress: () => void;
  icon?: string;
  color?: string;
}

/** 화면 우측 하단에 위치하는 플로팅 액션 버튼 */
export function FloatingActionButton({
  onPress,
  icon = '➕',
  color = colors.primary,
}: FloatingActionButtonProps) {
  const fabStyle: ViewStyle = {
    ...styles.fab,
    backgroundColor: color,
  };

  return (
    <TouchableOpacity
      style={fabStyle}
      onPress={onPress}
      activeOpacity={0.8}>
      <Text style={styles.icon}>{icon}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: spacing.xxl,
    right: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    // 그림자 효과
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  icon: {
    fontSize: 24,
  },
});
